import type { CapturedRequest } from "@/src/shared/types/devsniff";
import { tryParseJson } from "@/src/utils/devsniff";

interface InterfaceShape {
  name: string;
  fields: string[];
}

function toPascalCase(value: string) {
  const cleaned = value
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

  return cleaned || "ApiResponse";
}

function createContext() {
  return {
    interfaces: [] as InterfaceShape[],
    inProgress: new Set<string>(),
    usedNames: new Set<string>(),
  };
}

function createUniqueName(baseName: string, usedNames: Set<string>) {
  let currentName = baseName;
  let suffix = 2;

  while (usedNames.has(currentName)) {
    currentName = `${baseName}${suffix}`;
    suffix += 1;
  }

  usedNames.add(currentName);
  return currentName;
}

function describeValue(
  valueName: string,
  value: unknown,
  context: ReturnType<typeof createContext>,
): string {
  if (value === null) {
    return "null";
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return "unknown[]";
    }

    const itemTypes = Array.from(
      new Set(value.map((item) => describeValue(`${valueName}Item`, item, context))),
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
      const baseName = createUniqueName(toPascalCase(valueName), context.usedNames);

      if (context.inProgress.has(baseName)) {
        return baseName;
      }

      context.inProgress.add(baseName);

      const fields = Object.entries(value as Record<string, unknown>).map(
        ([fieldName, fieldValue]) => {
          const fieldType = describeValue(
            `${baseName}${toPascalCase(fieldName)}`,
            fieldValue,
            context,
          );

          return `  ${fieldName}: ${fieldType};`;
        },
      );

      context.interfaces.push({
        name: baseName,
        fields,
      });

      context.inProgress.delete(baseName);
      return baseName;
    }
    default:
      return "unknown";
  }
}

export function generateTypeScriptSnippet(request: CapturedRequest) {
  const parsed = tryParseJson(request.responseBody);

  if (!parsed.ok) {
    return "// Type generation is available only when the response body is valid JSON.";
  }

  const context = createContext();
  const rootName = toPascalCase(request.label || request.id);
  const rootType = describeValue(rootName, parsed.value, context);

  const interfaces = context.interfaces
    .map(
      (shape) =>
        `export interface ${shape.name} {\n${shape.fields.join("\n")}\n}`,
    )
    .join("\n\n");

  return `${interfaces}\n\nexport type ${rootName}Response = ${rootType};`;
}
