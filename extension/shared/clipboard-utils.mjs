export const COPY_FEEDBACK_RESET_MS = 1600;

export async function copyTextToClipboard(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return "clipboard";
  }

  if (typeof document === "undefined") {
    throw new Error("Clipboard is unavailable in this environment.");
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";

  document.body.append(textarea);
  textarea.select();
  textarea.setSelectionRange(0, textarea.value.length);

  const didCopy = document.execCommand("copy");
  textarea.remove();

  if (!didCopy) {
    throw new Error("Clipboard copy failed.");
  }

  return "execCommand";
}

export function getCopyButtonLabel(format, status) {
  const normalizedFormat = String(format ?? "code");

  switch (status) {
    case "copying":
      return `Copying ${normalizedFormat}...`;
    case "copied":
      return `Copied ${normalizedFormat}`;
    case "error":
      return `Retry ${normalizedFormat}`;
    case "idle":
    default:
      return `Copy ${normalizedFormat}`;
  }
}

export function getCopyFeedbackMessage(format, status) {
  const normalizedFormat = String(format ?? "code");

  switch (status) {
    case "copying":
      return `Copying the clean ${normalizedFormat} snippet to your clipboard...`;
    case "copied":
      return `The ${normalizedFormat} snippet is now in your clipboard.`;
    case "error":
      return `Clipboard access failed. Try again or check the browser permission.`;
    case "idle":
    default:
      return `Ready to copy a clean ${normalizedFormat} snippet.`;
  }
}
