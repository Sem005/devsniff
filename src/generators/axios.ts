import type { CapturedRequest } from "@/src/shared/types/devsniff";
import { cleanHeaders, tryParseJson } from "@/src/utils/devsniff";

function toPascalCase(value: string) {
  const cleaned = value
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

  return cleaned || "CapturedRequest";
}

function createFunctionName(request: CapturedRequest) {
  const pascalName = toPascalCase(request.label || request.id);
  return `${pascalName.charAt(0).toLowerCase()}${pascalName.slice(1)}Request`;
}

function createHeaderBlock(request: CapturedRequest) {
  const headers = cleanHeaders(request.requestHeaders);

  if (headers.length === 0) {
    return "";
  }

  const content = headers
    .map((header) => `    ${JSON.stringify(header.name)}: ${JSON.stringify(header.value)}`)
    .join(",\n");

  return `  headers: {\n${content}\n  },\n`;
}

function createDataBlock(request: CapturedRequest) {
  if (!request.requestBody || request.method === "GET") {
    return "";
  }

  const parsed = tryParseJson(request.requestBody);

  if (parsed.ok) {
    const serialized = JSON.stringify(parsed.value, null, 2)
      .split("\n")
      .map((line) => `    ${line}`)
      .join("\n");

    return `  data: ${serialized.trimStart()},\n`;
  }

  return `  data: ${JSON.stringify(request.requestBody)},\n`;
}

export function generateAxiosSnippet(request: CapturedRequest) {
  return `import axios from "axios";

export async function ${createFunctionName(request)}() {
  const { data } = await axios({
  method: ${JSON.stringify(request.method.toLowerCase())},
  url: ${JSON.stringify(request.url)},
${createHeaderBlock(request)}${createDataBlock(request)}  });

  return data;
}`;
}
