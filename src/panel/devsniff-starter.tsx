"use client";

import {
  startTransition,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
} from "react";
import { generateSnippet } from "@/src/generators";
import {
  COPY_FEEDBACK_RESET_MS,
  copyTextToClipboard,
  getCopyButtonLabel,
  getCopyFeedbackMessage,
} from "@/src/shared/runtime/clipboard";
import { mockCapturedRequests } from "@/src/shared/mocks/captured-requests";
import type {
  DetailTab,
  FilterState,
  MethodFilter,
  SnippetFormat,
} from "@/src/shared/types/devsniff";
import {
  cleanHeaders,
  DETAIL_TABS,
  filterCapturedRequests,
  getMethodTone,
  getResponseKind,
  getStatusTone,
  METHOD_OPTIONS,
  prettifyContent,
  renderHeadersView,
  SNIPPET_FORMATS,
  truncateUrl,
} from "@/src/utils/devsniff";

type CopyStatus = "idle" | "copying" | "copied" | "error";

export function DevSniffStarter() {
  const [requests, setRequests] = useState(mockCapturedRequests);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    mockCapturedRequests[0]?.id ?? null,
  );
  const [detailTab, setDetailTab] = useState<DetailTab>("response");
  const [snippetTab, setSnippetTab] = useState<SnippetFormat>("fetch");
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    method: "ALL",
  });
  const copyTimerRef = useRef<number | null>(null);
  const deferredSearch = useDeferredValue(filters.search);
  const visibleRequests = filterCapturedRequests(requests, {
    ...filters,
    search: deferredSearch,
  });
  const resolvedSelectedRequestId = visibleRequests.some(
    (request) => request.id === selectedRequestId,
  )
    ? selectedRequestId
    : visibleRequests[0]?.id ?? null;
  const selectedRequest =
    visibleRequests.find((request) => request.id === resolvedSelectedRequestId) ??
    null;
  const activeSnippet = selectedRequest
    ? generateSnippet(selectedRequest, snippetTab)
    : "// Select a captured request to inspect generated code.";

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  function resetCopyFeedback() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }

    setCopyStatus("idle");
  }

  function scheduleCopyReset() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus("idle");
      copyTimerRef.current = null;
    }, COPY_FEEDBACK_RESET_MS);
  }

  async function handleCopySnippet() {
    if (!selectedRequest) {
      return;
    }

    setCopyStatus("copying");

    try {
      await copyTextToClipboard(activeSnippet);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }

    scheduleCopyReset();
  }

  function updateSearch(search: string) {
    startTransition(() => {
      setFilters((currentFilters) => ({
        ...currentFilters,
        search,
      }));
    });
  }

  function updateMethod(method: MethodFilter) {
    startTransition(() => {
      setFilters((currentFilters) => ({
        ...currentFilters,
        method,
      }));
    });
  }

  function restoreDemo() {
    setRequests(mockCapturedRequests);
    setSelectedRequestId(mockCapturedRequests[0]?.id ?? null);
    resetCopyFeedback();
  }

  const totalHeaders = selectedRequest
    ? cleanHeaders(selectedRequest.requestHeaders).length
    : 0;

  return (
    <section className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Captured calls"
          value={String(requests.length)}
          helper="Mock session in component state"
        />
        <MetricCard
          label="Visible after filters"
          value={String(visibleRequests.length)}
          helper="Search + method filter wired"
        />
        <MetricCard
          label="Headers kept for codegen"
          value={String(totalHeaders)}
          helper="Noise headers removed"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.94fr_1.06fr]">
        <div className="glass-panel rounded-[28px] p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-[var(--ink-soft)]">
                Session Capture
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-[var(--ink-strong)]">
                API request feed
              </h2>
            </div>
            <button
              className="rounded-full border border-white/12 px-4 py-2 text-sm font-medium text-[var(--ink-strong)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              onClick={() => {
                setRequests([]);
                setSelectedRequestId(null);
              }}
              type="button"
            >
              Clear
            </button>
          </div>

          <div className="mb-4 grid gap-3 md:grid-cols-[1fr_160px]">
            <label className="grid gap-2">
              <span className="text-xs uppercase tracking-[0.24em] text-[var(--ink-soft)]">
                Search URL
              </span>
              <input
                className="rounded-2xl border border-white/12 bg-black/20 px-4 py-3 text-sm text-[var(--ink-strong)] outline-none transition placeholder:text-[var(--ink-soft)] focus:border-[var(--accent)]"
                onChange={(event) => updateSearch(event.target.value)}
                placeholder="projects, auth, mockups..."
                value={filters.search}
              />
            </label>

            <label className="grid gap-2">
              <span className="text-xs uppercase tracking-[0.24em] text-[var(--ink-soft)]">
                Method
              </span>
              <select
                className="rounded-2xl border border-white/12 bg-black/20 px-4 py-3 text-sm text-[var(--ink-strong)] outline-none transition focus:border-[var(--accent)]"
                onChange={(event) => updateMethod(event.target.value as MethodFilter)}
                value={filters.method}
              >
                {METHOD_OPTIONS.map((method) => (
                  <option className="bg-[var(--surface-card)]" key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {visibleRequests.length ? (
            <div className="grid gap-3">
              {visibleRequests.map((request) => {
                const isSelected = request.id === resolvedSelectedRequestId;

                return (
                  <button
                    className={`rounded-[24px] border px-4 py-4 text-left transition ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--surface-card)] shadow-[0_18px_50px_rgba(0,0,0,0.22)]"
                        : "border-white/8 bg-black/10 hover:border-white/16 hover:bg-black/18"
                    }`}
                    key={request.id}
                    onClick={() => {
                      setSelectedRequestId(request.id);
                      resetCopyFeedback();
                    }}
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
                      <span>{getResponseKind(request)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[24px] border border-dashed border-white/12 bg-black/10 px-5 py-10 text-center">
              <p className="text-lg font-medium text-[var(--ink-strong)]">
                No request in the current session.
              </p>
              <p className="mt-2 text-sm text-[var(--ink-soft)]">
                The starter keeps everything in memory while the DevTools window is open.
              </p>
              <button
                className="mt-5 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--surface-contrast)] transition hover:opacity-90"
                onClick={restoreDemo}
                type="button"
              >
                Restore demo session
              </button>
            </div>
          )}
        </div>

        <div className="grid gap-6">
          <div className="glass-panel rounded-[28px] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-[var(--ink-soft)]">
                  Request Details
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-[var(--ink-strong)]">
                  Inspect headers, payload and response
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
                    onClick={() => setDetailTab(tab)}
                    type="button"
                  >
                    {tab}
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
                  </div>
                  <p className="mt-3 font-mono text-xs leading-6 text-[var(--ink-soft)]">
                    {selectedRequest.url}
                  </p>
                </div>

                <pre className="overflow-x-auto rounded-[24px] border border-white/8 bg-[#0f1724] p-5 font-mono text-[13px] leading-6 text-slate-100">
                  {detailTab === "headers" && renderHeadersView(selectedRequest)}
                  {detailTab === "payload" && prettifyContent(selectedRequest.requestBody)}
                  {detailTab === "response" && prettifyContent(selectedRequest.responseBody)}
                </pre>
              </div>
            ) : (
              <div className="mt-5 rounded-[24px] border border-dashed border-white/12 bg-black/10 px-5 py-8 text-sm text-[var(--ink-soft)]">
                Select a request to display its capture details.
              </div>
            )}
          </div>

          <div className="glass-panel rounded-[28px] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-[var(--ink-soft)]">
                  Code Generation
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-[var(--ink-strong)]">
                  Fetch, Axios and TypeScript from one capture
                </h2>
              </div>
              <button
                className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--surface-contrast)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!selectedRequest || copyStatus === "copying"}
                onClick={handleCopySnippet}
                type="button"
              >
                {getCopyButtonLabel(snippetTab, copyStatus)}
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
                  onClick={() => {
                    setSnippetTab(tab);
                    resetCopyFeedback();
                  }}
                  type="button"
                >
                  {tab}
                </button>
              ))}
            </div>

            <p className="mt-4 text-sm text-[var(--ink-soft)]">
              {selectedRequest
                ? getCopyFeedbackMessage(snippetTab, copyStatus)
                : "Select a request to unlock clipboard export."}
            </p>

            <pre className="mt-5 overflow-x-auto rounded-[24px] border border-white/8 bg-[#0f1724] p-5 font-mono text-[13px] leading-6 text-slate-100">
              {activeSnippet}
            </pre>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <StarterCard
          title="Shared domain"
          copy="The shared runtime now lives under extension/shared, and the Next starter consumes it through typed wrappers."
        />
        <StarterCard
          title="Generators ready"
          copy="Fetch, Axios and TypeScript generators already consume the same captured request contract."
        />
        <StarterCard
          title="Mock-driven UI"
          copy="The panel is usable today with local fixtures, so design and behavior can move before wiring the Chrome APIs."
        />
      </div>
    </section>
  );
}

function MetricCard({
  helper,
  label,
  value,
}: {
  helper: string;
  label: string;
  value: string;
}) {
  return (
    <article className="glass-panel rounded-[24px] p-4">
      <p className="text-xs uppercase tracking-[0.24em] text-[var(--ink-soft)]">
        {label}
      </p>
      <p className="mt-4 text-4xl font-semibold text-[var(--ink-strong)]">{value}</p>
      <p className="mt-2 text-sm text-[var(--ink-soft)]">{helper}</p>
    </article>
  );
}

function StarterCard({ copy, title }: { copy: string; title: string }) {
  return (
    <article className="glass-panel rounded-[24px] p-5">
      <h3 className="text-lg font-semibold text-[var(--ink-strong)]">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{copy}</p>
    </article>
  );
}
