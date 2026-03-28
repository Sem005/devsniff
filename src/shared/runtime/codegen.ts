import * as runtime from "@/extension/shared/codegen.mjs";
import type { CapturedRequest, SnippetFormat } from "@/src/shared/types/devsniff";

interface CodegenRuntime {
  generateAxiosSnippet(request: CapturedRequest): string;
  generateFetchSnippet(request: CapturedRequest): string;
  generateSnippet(request: CapturedRequest, format: SnippetFormat): string;
  generateTypeScriptSnippet(request: CapturedRequest): string;
}

const sharedRuntime = runtime as CodegenRuntime;

export function generateAxiosSnippet(request: CapturedRequest) {
  return sharedRuntime.generateAxiosSnippet(request);
}

export function generateFetchSnippet(request: CapturedRequest) {
  return sharedRuntime.generateFetchSnippet(request);
}

export function generateSnippet(request: CapturedRequest, format: SnippetFormat) {
  return sharedRuntime.generateSnippet(request, format);
}

export function generateTypeScriptSnippet(request: CapturedRequest) {
  return sharedRuntime.generateTypeScriptSnippet(request);
}
