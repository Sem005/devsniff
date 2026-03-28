import { generateSnippet as runtimeGenerateSnippet } from "@/src/shared/runtime/codegen";
import type {
  CapturedRequest,
  SnippetFormat,
} from "@/src/shared/types/devsniff";

export function generateSnippet(
  request: CapturedRequest,
  format: SnippetFormat,
) {
  return runtimeGenerateSnippet(request, format);
}
