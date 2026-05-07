"use client";

import { useTranslation } from "react-i18next";
import type { CopyStatus } from "@/src/panel/types";
import type {
  CapturedRequest,
  SnippetFormat,
} from "@/src/shared/types/devsniff";
import { SNIPPET_FORMATS } from "@/src/utils/devsniff";

interface CodeGenerationPanelProps {
  activeSnippet: string;
  copyStatus: CopyStatus;
  selectedRequest: CapturedRequest | null;
  snippetTab: SnippetFormat;
  onCopy: () => void;
  onSnippetTabChange: (tab: SnippetFormat) => void;
}

export function CodeGenerationPanel({
  activeSnippet,
  copyStatus,
  selectedRequest,
  snippetTab,
  onCopy,
  onSnippetTabChange,
}: CodeGenerationPanelProps) {
  const { t } = useTranslation();

  function getFormatLabel(format: SnippetFormat) {
    return t(`starter.codegen.formats.${format}`);
  }

  function getCopyLabel(status: CopyStatus) {
    return t(`starter.copy.button.${status}`, {
      format: getFormatLabel(snippetTab),
    });
  }

  function getCopyMessage(status: CopyStatus) {
    return t(`starter.copy.message.${status}`, {
      format: getFormatLabel(snippetTab),
    });
  }

  return (
    <div className="glass-panel rounded-[28px] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--ink-soft)]">
            {t("starter.codegen.kicker")}
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-[var(--ink-strong)]">
            {t("starter.codegen.title")}
          </h2>
        </div>
        <button
          className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--surface-contrast)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!selectedRequest || copyStatus === "copying"}
          onClick={onCopy}
          type="button"
        >
          {getCopyLabel(copyStatus)}
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {SNIPPET_FORMATS.map((tab) => (
          <button
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              tab === snippetTab
                ? "bg-[var(--accent)] text-[var(--surface-contrast)]"
                : "border border-white/10 text-[var(--ink-soft)] hover:text-[var(--ink-strong)]"
            }`}
            key={tab}
            onClick={() => onSnippetTabChange(tab)}
            type="button"
          >
            {getFormatLabel(tab)}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-[var(--ink-soft)]">
        {selectedRequest ? getCopyMessage(copyStatus) : t("starter.codegen.unlock")}
      </p>

      <pre className="mt-5 overflow-x-auto rounded-[24px] border border-white/8 bg-[#0f1724] p-5 font-mono text-[13px] leading-6 text-slate-100">
        {selectedRequest ? activeSnippet : `// ${t("starter.codegen.empty")}`}
      </pre>
    </div>
  );
}
