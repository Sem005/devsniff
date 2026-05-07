"use client";

import { useTranslation } from "react-i18next";
import type {
  CapturedRequest,
  DetailTab,
} from "@/src/shared/types/devsniff";
import {
  DETAIL_TABS,
  getMethodTone,
  getResponseKind,
  getStatusTone,
  prettifyContent,
  renderHeadersView,
} from "@/src/utils/devsniff";

interface RequestDetailsPanelProps {
  detailTab: DetailTab;
  selectedRequest: CapturedRequest | null;
  onDetailTabChange: (tab: DetailTab) => void;
}

export function RequestDetailsPanel({
  detailTab,
  selectedRequest,
  onDetailTabChange,
}: RequestDetailsPanelProps) {
  const { t } = useTranslation();

  function getResponseKindLabel(kind: string) {
    return t(`starter.responseKind.${kind.toLowerCase()}`);
  }

  function getFormattedContent(value?: string) {
    return prettifyContent(value, t("starter.details.noContent"));
  }

  return (
    <div className="glass-panel rounded-[28px] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--ink-soft)]">
            {t("starter.details.kicker")}
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-[var(--ink-strong)]">
            {t("starter.details.title")}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {DETAIL_TABS.map((tab) => (
            <button
              className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                tab === detailTab
                  ? "bg-[var(--accent)] text-[var(--surface-contrast)]"
                  : "border border-white/10 text-[var(--ink-soft)] hover:text-[var(--ink-strong)]"
              }`}
              key={tab}
              onClick={() => onDetailTabChange(tab)}
              type="button"
            >
              {t(`starter.details.tabs.${tab}`)}
            </button>
          ))}
        </div>
      </div>

      {selectedRequest ? (
        <div className="mt-5 grid gap-4">
          <div className="rounded-[24px] border border-white/8 bg-black/14 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`text-sm font-semibold tracking-[0.18em] ${getMethodTone(selectedRequest.method)}`}
              >
                {selectedRequest.method}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs ring-1 ${getStatusTone(selectedRequest.status)}`}
              >
                {selectedRequest.status}
              </span>
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                {selectedRequest.durationMs} ms
              </span>
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                {getResponseKindLabel(getResponseKind(selectedRequest))}
              </span>
            </div>
            <p className="mt-3 font-mono text-xs leading-6 text-[var(--ink-soft)]">
              {selectedRequest.url}
            </p>
          </div>

          <pre className="overflow-x-auto rounded-[24px] border border-white/8 bg-[#0f1724] p-5 font-mono text-[13px] leading-6 text-slate-100">
            {detailTab === "headers" &&
              renderHeadersView(selectedRequest, {
                requestTitle: t("starter.details.headersBlock.requestTitle"),
                responseTitle: t("starter.details.headersBlock.responseTitle"),
                emptyRequest: t("starter.details.headersBlock.emptyRequest"),
                emptyResponse: t("starter.details.headersBlock.emptyResponse"),
              })}
            {detailTab === "payload" && getFormattedContent(selectedRequest.requestBody)}
            {detailTab === "response" &&
              getFormattedContent(selectedRequest.responseBody)}
          </pre>
        </div>
      ) : (
        <div className="mt-5 rounded-[24px] border border-dashed border-white/12 bg-black/10 px-5 py-8 text-sm text-[var(--ink-soft)]">
          {t("starter.details.empty")}
        </div>
      )}
    </div>
  );
}
