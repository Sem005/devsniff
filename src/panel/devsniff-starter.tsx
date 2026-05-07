"use client";

import { startTransition, useDeferredValue, useEffect, useRef, useState } from "react";
import { generateSnippet } from "@/src/generators";
import { CodeGenerationPanel } from "@/src/panel/components/code-generation-panel";
import { RequestDetailsPanel } from "@/src/panel/components/request-details-panel";
import { RequestFeedPanel } from "@/src/panel/components/request-feed-panel";
import { StarterMetrics } from "@/src/panel/components/starter-metrics";
import type { CopyStatus } from "@/src/panel/types";
import {
  COPY_FEEDBACK_RESET_MS,
  copyTextToClipboard,
} from "@/src/shared/runtime/clipboard";
import { mockCapturedRequests } from "@/src/shared/mocks/captured-requests";
import type {
  DetailTab,
  FilterState,
  MethodFilter,
  SnippetFormat,
} from "@/src/shared/types/devsniff";
import { cleanHeaders, filterCapturedRequests } from "@/src/utils/devsniff";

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
    : "";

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
      <StarterMetrics
        capturedCount={requests.length}
        headerCount={totalHeaders}
        visibleCount={visibleRequests.length}
      />

      <div className="grid gap-6 xl:grid-cols-[0.94fr_1.06fr]">
        <RequestFeedPanel
          activeRequestId={resolvedSelectedRequestId}
          method={filters.method}
          search={filters.search}
          visibleRequests={visibleRequests}
          onClear={() => {
            setRequests([]);
            setSelectedRequestId(null);
            resetCopyFeedback();
          }}
          onMethodChange={updateMethod}
          onRequestSelect={(requestId) => {
            setSelectedRequestId(requestId);
            resetCopyFeedback();
          }}
          onRestore={restoreDemo}
          onSearchChange={updateSearch}
        />

        <div className="grid gap-6">
          <RequestDetailsPanel
            detailTab={detailTab}
            selectedRequest={selectedRequest}
            onDetailTabChange={setDetailTab}
          />

          <CodeGenerationPanel
            activeSnippet={activeSnippet}
            copyStatus={copyStatus}
            selectedRequest={selectedRequest}
            snippetTab={snippetTab}
            onCopy={handleCopySnippet}
            onSnippetTabChange={(tab) => {
              setSnippetTab(tab);
              resetCopyFeedback();
            }}
          />
        </div>
      </div>
    </section>
  );
}
