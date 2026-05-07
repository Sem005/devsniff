"use client";

import { useTranslation } from "react-i18next";
import type {
  CapturedRequest,
  MethodFilter,
} from "@/src/shared/types/devsniff";
import {
  getMethodTone,
  getResponseKind,
  getStatusTone,
  METHOD_OPTIONS,
  truncateUrl,
} from "@/src/utils/devsniff";

interface RequestFeedPanelProps {
  activeRequestId: string | null;
  method: MethodFilter;
  search: string;
  visibleRequests: CapturedRequest[];
  onClear: () => void;
  onMethodChange: (method: MethodFilter) => void;
  onRequestSelect: (requestId: string) => void;
  onRestore: () => void;
  onSearchChange: (search: string) => void;
}

export function RequestFeedPanel({
  activeRequestId,
  method,
  search,
  visibleRequests,
  onClear,
  onMethodChange,
  onRequestSelect,
  onRestore,
  onSearchChange,
}: RequestFeedPanelProps) {
  const { t } = useTranslation();

  function getMethodLabel(value: MethodFilter) {
    if (value === "ALL") {
      return t("starter.feed.methodOptions.all");
    }

    return value;
  }

  function getResponseKindLabel(kind: string) {
    return t(`starter.responseKind.${kind.toLowerCase()}`);
  }

  return (
    <div className="glass-panel rounded-[28px] p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--ink-soft)]">
            {t("starter.feed.kicker")}
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-[var(--ink-strong)]">
            {t("starter.feed.title")}
          </h2>
        </div>
        <button
          className="rounded-full border border-white/12 px-4 py-2 text-sm font-medium text-[var(--ink-strong)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          onClick={onClear}
          type="button"
        >
          {t("starter.feed.clear")}
        </button>
      </div>

      <div className="mb-4 grid gap-3 md:grid-cols-[1fr_160px]">
        <label className="grid gap-2">
          <span className="text-xs uppercase tracking-[0.24em] text-[var(--ink-soft)]">
            {t("starter.feed.searchLabel")}
          </span>
          <input
            className="rounded-2xl border border-white/12 bg-black/20 px-4 py-3 text-sm text-[var(--ink-strong)] outline-none transition placeholder:text-[var(--ink-soft)] focus:border-[var(--accent)]"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={t("starter.feed.searchPlaceholder")}
            value={search}
          />
        </label>

        <label className="grid gap-2">
          <span className="text-xs uppercase tracking-[0.24em] text-[var(--ink-soft)]">
            {t("starter.feed.methodLabel")}
          </span>
          <select
            className="rounded-2xl border border-white/12 bg-black/20 px-4 py-3 text-sm text-[var(--ink-strong)] outline-none transition focus:border-[var(--accent)]"
            onChange={(event) => onMethodChange(event.target.value as MethodFilter)}
            value={method}
          >
            {METHOD_OPTIONS.map((option) => (
              <option className="bg-[var(--surface-card)]" key={option} value={option}>
                {getMethodLabel(option)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {visibleRequests.length ? (
        <div className="grid gap-3">
          {visibleRequests.map((request) => {
            const isSelected = request.id === activeRequestId;

            return (
              <button
                className={`rounded-[24px] border px-4 py-4 text-left transition ${
                  isSelected
                    ? "border-[var(--accent)] bg-[var(--surface-card)] shadow-[0_18px_50px_rgba(0,0,0,0.22)]"
                    : "border-white/8 bg-black/10 hover:border-white/16 hover:bg-black/18"
                }`}
                key={request.id}
                onClick={() => onRequestSelect(request.id)}
                type="button"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`text-sm font-semibold tracking-[0.18em] ${getMethodTone(request.method)}`}
                  >
                    {request.method}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs ring-1 ${getStatusTone(request.status)}`}
                  >
                    {request.status}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-semibold text-[var(--ink-strong)]">
                  {request.label}
                </h3>
                <p className="mt-2 font-mono text-xs leading-6 text-[var(--ink-soft)]">
                  {truncateUrl(request.url)}
                </p>

                <div className="mt-4 flex items-center gap-3 text-xs text-[var(--ink-soft)]">
                  <span>{request.durationMs} ms</span>
                  <span className="h-1 w-1 rounded-full bg-[var(--ink-soft)]" />
                  <span>{getResponseKindLabel(getResponseKind(request))}</span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[24px] border border-dashed border-white/12 bg-black/10 px-5 py-10 text-center">
          <p className="text-lg font-medium text-[var(--ink-strong)]">
            {t("starter.feed.emptyTitle")}
          </p>
          <p className="mt-2 text-sm text-[var(--ink-soft)]">
            {t("starter.feed.emptyBody")}
          </p>
          <button
            className="mt-5 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--surface-contrast)] transition hover:opacity-90"
            onClick={onRestore}
            type="button"
          >
            {t("starter.feed.restore")}
          </button>
        </div>
      )}
    </div>
  );
}
