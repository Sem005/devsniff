import { generateTypeScriptSnippet as runtimeGenerateTypeScriptSnippet } from "@/src/shared/runtime/codegen";
import type { CapturedRequest } from "@/src/shared/types/devsniff";

export function generateTypeScriptSnippet(request: CapturedRequest) {
  return runtimeGenerateTypeScriptSnippet(request);
}
