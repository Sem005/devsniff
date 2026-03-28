import { generateAxiosSnippet as runtimeGenerateAxiosSnippet } from "@/src/shared/runtime/codegen";
import type { CapturedRequest } from "@/src/shared/types/devsniff";

export function generateAxiosSnippet(request: CapturedRequest) {
  return runtimeGenerateAxiosSnippet(request);
}
