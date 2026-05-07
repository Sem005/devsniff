import { cleanHeaders, tryParseJson } from "./request-utils.mjs";

function getHeaderValue(headers, headerName) {
  const normalizedName = String(headerName ?? "").toLowerCase();

  return (
    headers.find((header) => String(header.name ?? "").toLowerCase() === normalizedName)
      ?.value ?? ""
  );
}

function normalizeMimeType(mimeType) {
  return String(mimeType ?? "").split(";")[0].trim().toLowerCase();
}

function isFormUrlEncodedMimeType(mimeType) {
  return normalizeMimeType(mimeType) === "application/x-www-form-urlencoded";
}

function tryParseFormEncodedEntries(value) {
  const normalizedValue = String(value ?? "").trim();

  if (!normalizedValue) {
    return null;
  }

  const params = new URLSearchParams(normalizedValue);
  const entries = Array.from(params.entries());

  return entries.length > 0 ? entries : null;
}

function createHeaderBlock(request) {
  const headers = cleanHeaders(request.requestHeaders);

  if (headers.length === 0) {
    return "";
  }

  const content = headers
    .map((header) => `    ${JSON.stringify(header.name)}: ${JSON.stringify(header.value)}`)
    .join(",\n");

  return `  headers: {\n${content}\n  },\n`;
}

function createJsonBodyBlock(propertyName, request) {
  if (!request.requestBody || request.method === "GET") {
    return "";
  }

  const contentType = getHeaderValue(request.requestHeaders, "content-type");

  if (isFormUrlEncodedMimeType(contentType)) {
    const entries = tryParseFormEncodedEntries(request.requestBody);

    if (entries) {
      const serializedEntries = entries
        .map(
          ([name, value]) =>
            `    [${JSON.stringify(name)}, ${JSON.stringify(value)}],`,
        )
        .join("\n");

      return `  ${propertyName}: new URLSearchParams([\n${serializedEntries}\n  ]).toString(),\n`;
    }
  }

  const parsed = tryParseJson(request.requestBody);

  if (parsed.ok) {
    const serialized = JSON.stringify(parsed.value, null, 2)
      .split("\n")
      .map((line) => `    ${line}`)
      .join("\n");

    if (propertyName === "body") {
      return `  body: JSON.stringify(\n${serialized}\n  ),\n`;
    }

    return `  data: ${serialized.trimStart()},\n`;
  }

  return `  ${propertyName}: ${JSON.stringify(request.requestBody)},\n`;
}

function toPascalCase(value) {
  const cleaned = String(value)
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

  return cleaned || "ApiResponse";
}

function toCamelCase(value) {
  const pascal = toPascalCase(value);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function createFunctionName(request) {
  return `${toCamelCase(request.label || request.id)}Request`;
}

function createTypeContext() {
  return {
    interfaces: [],
    usedNames: new Set(),
    inProgress: new Set(),
  };
}

function createUniqueName(baseName, usedNames) {
  let name = baseName;
  let suffix = 2;

  while (usedNames.has(name)) {
    name = `${baseName}${suffix}`;
    suffix += 1;
  }

  usedNames.add(name);
  return name;
}

function describeType(valueName, value, context) {
  if (value === null) {
    return "null";
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return "unknown[]";
    }

    const itemTypes = Array.from(
      new Set(value.map((item) => describeType(`${valueName}Item`, item, context))),
    );

    if (itemTypes.length === 1) {
      return `${itemTypes[0]}[]`;
    }

    return `(${itemTypes.join(" | ")})[]`;
  }

  switch (typeof value) {
    case "string":
      return "string";
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    case "object": {
      const interfaceName = createUniqueName(toPascalCase(valueName), context.usedNames);

      if (context.inProgress.has(interfaceName)) {
        return interfaceName;
      }

      context.inProgress.add(interfaceName);

      const fields = Object.entries(value).map(([fieldName, fieldValue]) => {
        const fieldType = describeType(
          `${interfaceName}${toPascalCase(fieldName)}`,
          fieldValue,
          context,
        );

        return `  ${fieldName}: ${fieldType};`;
      });

      context.interfaces.push({ name: interfaceName, fields });
      context.inProgress.delete(interfaceName);

      return interfaceName;
    }
    default:
      return "unknown";
  }
}

export function generateFetchSnippet(request) {
  const responseReader = request.responseMimeType?.toLowerCase().includes("json")
    ? "await response.json()"
    : "await response.text()";

  return `export async function ${createFunctionName(request)}() {
  const response = await fetch(${JSON.stringify(request.url)}, {
  method: ${JSON.stringify(request.method)},
${createHeaderBlock(request)}${createJsonBodyBlock("body", request)}  });

  if (!response.ok) {
    throw new Error(\`Request failed with status \${response.status}\`);
  }

  const data = ${responseReader};
  return data;
}`;
}

export function generateAxiosSnippet(request) {
  return `import axios from "axios";

export async function ${createFunctionName(request)}() {
  const { data } = await axios({
  method: ${JSON.stringify(String(request.method).toLowerCase())},
  url: ${JSON.stringify(request.url)},
${createHeaderBlock(request)}${createJsonBodyBlock("data", request)}  });

  return data;
}`;
}

export function generateTypeScriptSnippet(request) {
  const parsed = tryParseJson(request.responseBody);

  if (!parsed.ok) {
    return "// Type generation is available only for JSON responses.";
  }

  const context = createTypeContext();
  const rootName = toPascalCase(request.label || request.id);
  const rootType = describeType(rootName, parsed.value, context);

  const interfaces = context.interfaces
    .map(
      (shape) =>
        `export interface ${shape.name} {\n${shape.fields.join("\n")}\n}`,
    )
    .join("\n\n");

  return `${interfaces}\n\nexport type ${rootName}Response = ${rootType};`;
}

export function generateSnippet(request, format) {
  switch (format) {
    case "axios":
      return generateAxiosSnippet(request);
    case "typescript":
      return generateTypeScriptSnippet(request);
    case "fetch":
    default:
      return generateFetchSnippet(request);
  }
}
