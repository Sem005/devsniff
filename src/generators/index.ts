import type {
  CapturedRequest,
  SnippetFormat,
} from "@/src/shared/types/devsniff";
import { generateAxiosSnippet } from "@/src/generators/axios";
import { generateFetchSnippet } from "@/src/generators/fetch";
import { generateTypeScriptSnippet } from "@/src/generators/typescript";

export function generateSnippet(
  request: CapturedRequest,
  format: SnippetFormat,
) {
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
