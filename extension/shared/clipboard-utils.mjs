export const COPY_FEEDBACK_RESET_MS = 1600;

function interpolate(template, values = {}) {
  return Object.entries(values).reduce((output, [key, value]) => {
    return output.replaceAll(`{{${key}}}`, String(value));
  }, String(template ?? ""));
}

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

export function getCopyButtonLabel(format, status, labels = {}) {
  const normalizedFormat = String(format ?? "code");

  switch (status) {
    case "copying":
      return interpolate(labels.copying ?? "Copying {{format}}...", {
        format: normalizedFormat,
      });
    case "copied":
      return interpolate(labels.copied ?? "Copied {{format}}", {
        format: normalizedFormat,
      });
    case "error":
      return interpolate(labels.error ?? "Retry {{format}}", {
        format: normalizedFormat,
      });
    case "idle":
    default:
      return interpolate(labels.idle ?? "Copy {{format}}", {
        format: normalizedFormat,
      });
  }
}

export function getCopyFeedbackMessage(format, status, labels = {}) {
  const normalizedFormat = String(format ?? "code");

  switch (status) {
    case "copying":
      return interpolate(
        labels.copying ??
          "Copying the clean {{format}} snippet to your clipboard...",
        {
          format: normalizedFormat,
        },
      );
    case "copied":
      return interpolate(
        labels.copied ?? "The {{format}} snippet is now in your clipboard.",
        {
          format: normalizedFormat,
        },
      );
    case "error":
      return interpolate(
        labels.error ??
          "Clipboard access failed. Try again or check the browser permission.",
        {
          format: normalizedFormat,
        },
      );
    case "idle":
    default:
      return interpolate(
        labels.idle ?? "Ready to copy a clean {{format}} snippet.",
        {
          format: normalizedFormat,
        },
      );
  }
}
