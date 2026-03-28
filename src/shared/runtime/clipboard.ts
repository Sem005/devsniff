import * as runtime from "@/extension/shared/clipboard-utils.mjs";
import type { SnippetFormat } from "@/src/shared/types/devsniff";

type CopyStatus = "idle" | "copying" | "copied" | "error";

interface ClipboardRuntime {
  COPY_FEEDBACK_RESET_MS: number;
  copyTextToClipboard(value: string): Promise<string>;
  getCopyButtonLabel(format: SnippetFormat, status: CopyStatus): string;
  getCopyFeedbackMessage(format: SnippetFormat, status: CopyStatus): string;
}

const sharedRuntime = runtime as ClipboardRuntime;

export const COPY_FEEDBACK_RESET_MS = sharedRuntime.COPY_FEEDBACK_RESET_MS;

export function copyTextToClipboard(value: string) {
  return sharedRuntime.copyTextToClipboard(value);
}

export function getCopyButtonLabel(format: SnippetFormat, status: CopyStatus) {
  return sharedRuntime.getCopyButtonLabel(format, status);
}

export function getCopyFeedbackMessage(
  format: SnippetFormat,
  status: CopyStatus,
) {
  return sharedRuntime.getCopyFeedbackMessage(format, status);
}
