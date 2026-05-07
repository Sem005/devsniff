import * as runtime from "@/extension/shared/clipboard-utils.mjs";
import type { SnippetFormat } from "@/src/shared/types/devsniff";

type CopyStatus = "idle" | "copying" | "copied" | "error";
type CopyLabels = {
  idle?: string;
  copying?: string;
  copied?: string;
  error?: string;
};

interface ClipboardRuntime {
  COPY_FEEDBACK_RESET_MS: number;
  copyTextToClipboard(value: string): Promise<string>;
  getCopyButtonLabel(
    format: SnippetFormat | string,
    status: CopyStatus,
    labels?: CopyLabels,
  ): string;
  getCopyFeedbackMessage(
    format: SnippetFormat | string,
    status: CopyStatus,
    labels?: CopyLabels,
  ): string;
}

const sharedRuntime = runtime as ClipboardRuntime;

export const COPY_FEEDBACK_RESET_MS = sharedRuntime.COPY_FEEDBACK_RESET_MS;

export function copyTextToClipboard(value: string) {
  return sharedRuntime.copyTextToClipboard(value);
}

export function getCopyButtonLabel(
  format: SnippetFormat | string,
  status: CopyStatus,
  labels?: CopyLabels,
) {
  return sharedRuntime.getCopyButtonLabel(format, status, labels);
}

export function getCopyFeedbackMessage(
  format: SnippetFormat | string,
  status: CopyStatus,
  labels?: CopyLabels,
) {
  return sharedRuntime.getCopyFeedbackMessage(format, status, labels);
}
