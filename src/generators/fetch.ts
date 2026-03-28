import { generateFetchSnippet as runtimeGenerateFetchSnippet } from "@/src/shared/runtime/codegen";
import type { CapturedRequest } from "@/src/shared/types/devsniff";

export function generateFetchSnippet(request: CapturedRequest) {
  return runtimeGenerateFetchSnippet(request);
}
