import { generateSnippet } from "./shared/codegen.mjs";
import {
  COPY_FEEDBACK_RESET_MS,
  copyTextToClipboard,
  getCopyButtonLabel,
  getCopyFeedbackMessage,
} from "./shared/clipboard-utils.mjs";
import {
  cleanHeaders,
  DETAIL_TABS,
  escapeHtml,
  filterRequests,
  getMethodTone,
  getResponseKind,
  getStatusTone,
  METHOD_OPTIONS,
  prettifyContent,
  renderHeadersView,
  SNIPPET_FORMATS,
  truncateUrl,
} from "./shared/request-utils.mjs";

const searchInput = document.querySelector("#searchInput");
const methodFilter = document.querySelector("#methodFilter");
const apiOnlyToggle = document.querySelector("#apiOnlyToggle");
const clearButton = document.querySelector("#clearButton");
const bridgeState = document.querySelector("#bridgeState");
const capturedCount = document.querySelector("#capturedCount");
const visibleCount = document.querySelector("#visibleCount");
const headerCount = document.querySelector("#headerCount");
const requestSummary = document.querySelector("#requestSummary");
const requestList = document.querySelector("#requestList");
const detailTitle = document.querySelector("#detailTitle");
const detailUrl = document.querySelector("#detailUrl");
const detailMeta = document.querySelector("#detailMeta");
const detailTabs = document.querySelector("#detailTabs");
const detailContent = document.querySelector("#detailContent");
const snippetTabs = document.querySelector("#snippetTabs");
const codeContent = document.querySelector("#codeContent");
const copyButton = document.querySelector("#copyButton");
const copyFeedback = document.querySelector("#copyFeedback");

const urlParams = new URLSearchParams(window.location.search);
const tabId = Number(urlParams.get("tabId") ?? "-1");
const port = chrome.runtime.connect({ name: "devsniff-panel" });

const state = {
  connected: false,
  requests: [],
  selectedRequestId: null,
  detailTab: "response",
  snippetTab: "fetch",
  copyStatus: "idle",
  filters: {
    search: "",
    method: "ALL",
    apiOnly: true,
  },
};
let copyResetTimer = null;

methodFilter.innerHTML = METHOD_OPTIONS.map((method) => {
  return `<option value="${method}">${method}</option>`;
}).join("");

detailTabs.innerHTML = DETAIL_TABS.map((tab) => {
  return `<button class="tab-button" data-detail-tab="${tab}" type="button">${tab}</button>`;
}).join("");

snippetTabs.innerHTML = SNIPPET_FORMATS.map((format) => {
  return `<button class="tab-button" data-snippet-tab="${format}" type="button">${format}</button>`;
}).join("");

searchInput.addEventListener("input", (event) => {
  state.filters.search = event.target.value;
  render();
});

methodFilter.addEventListener("change", (event) => {
  state.filters.method = event.target.value;
  render();
});

apiOnlyToggle.addEventListener("change", (event) => {
  state.filters.apiOnly = event.target.checked;
  render();
});

clearButton.addEventListener("click", () => {
  state.requests = [];
  state.selectedRequestId = null;
  resetCopyFeedback();
  render();
  port.postMessage({
    type: "session:clear",
    tabId,
  });
});

requestList.addEventListener("click", (event) => {
  const target = event.target.closest("[data-request-id]");

  if (!target) {
    return;
  }

  state.selectedRequestId = target.dataset.requestId;
  resetCopyFeedback();
  render();
});

detailTabs.addEventListener("click", (event) => {
  const target = event.target.closest("[data-detail-tab]");

  if (!target) {
    return;
  }

  state.detailTab = target.dataset.detailTab;
  render();
});

snippetTabs.addEventListener("click", (event) => {
  const target = event.target.closest("[data-snippet-tab]");

  if (!target) {
    return;
  }

  state.snippetTab = target.dataset.snippetTab;
  resetCopyFeedback();
  render();
});

copyButton.addEventListener("click", async () => {
  const selectedRequest = getSelectedRequest();

  if (!selectedRequest) {
    return;
  }

  state.copyStatus = "copying";
  renderCopyFeedback(selectedRequest);

  try {
    await copyTextToClipboard(generateSnippet(selectedRequest, state.snippetTab));
    state.copyStatus = "copied";
  } catch {
    state.copyStatus = "error";
  }

  renderCopyFeedback(selectedRequest);
  scheduleCopyReset();
});

port.onMessage.addListener((message) => {
  if (message.type !== "session:updated") {
    return;
  }

  state.connected = true;
  state.requests = Array.isArray(message.requests) ? message.requests : [];
  render();
});

port.onDisconnect.addListener(() => {
  state.connected = false;
  renderBridgeState();
});

if (Number.isFinite(tabId) && tabId >= 0) {
  port.postMessage({
    type: "panel:init",
    tabId,
  });

  port.postMessage({
    type: "session:get",
    tabId,
  });
} else {
  state.connected = false;
}

render();

function getVisibleRequests() {
  return filterRequests(state.requests, state.filters);
}

function resetCopyFeedback() {
  state.copyStatus = "idle";

  if (copyResetTimer !== null) {
    window.clearTimeout(copyResetTimer);
    copyResetTimer = null;
  }
}

function scheduleCopyReset() {
  if (copyResetTimer !== null) {
    window.clearTimeout(copyResetTimer);
  }

  copyResetTimer = window.setTimeout(() => {
    state.copyStatus = "idle";
    copyResetTimer = null;
    renderCopyFeedback(getSelectedRequest());
  }, COPY_FEEDBACK_RESET_MS);
}

function getSelectedRequest() {
  const visibleRequests = getVisibleRequests();

  if (!visibleRequests.length) {
    state.selectedRequestId = null;
    return null;
  }

  const selected =
    visibleRequests.find((request) => request.id === state.selectedRequestId) ??
    visibleRequests[0];

  state.selectedRequestId = selected.id;
  return selected;
}

function render() {
  const visibleRequests = getVisibleRequests();
  const selectedRequest = getSelectedRequest();

  capturedCount.textContent = String(state.requests.length);
  visibleCount.textContent = String(visibleRequests.length);
  headerCount.textContent = String(
    selectedRequest ? cleanHeaders(selectedRequest.requestHeaders).length : 0,
  );
  requestSummary.textContent = `${visibleRequests.length} visible`;

  renderBridgeState();
  renderRequestFeed(visibleRequests);
  renderDetailTabs();
  renderSnippetTabs();
  renderDetails(selectedRequest);
  renderCode(selectedRequest);
  renderCopyFeedback(selectedRequest);
}

function renderBridgeState() {
  if (state.connected) {
    bridgeState.dataset.state = "online";
    bridgeState.textContent = `Bridge live on tab #${tabId}`;
    return;
  }

  bridgeState.dataset.state = "offline";
  bridgeState.textContent = "Bridge offline";
}

function renderRequestFeed(visibleRequests) {
  if (!visibleRequests.length) {
    requestList.innerHTML = `<div class="empty-state">No request matches the current filters. Open DevTools Network activity or relax the filters.</div>`;
    return;
  }

  requestList.innerHTML = visibleRequests
    .map((request) => {
      const isSelected = request.id === state.selectedRequestId;

      return `
        <button
          class="request-card ${isSelected ? "is-selected" : ""}"
          data-request-id="${escapeHtml(request.id)}"
          type="button"
        >
          <div class="request-card-top">
            <span class="method-pill ${getMethodTone(request.method)}">${escapeHtml(
              request.method,
            )}</span>
            <span class="status-pill ${getStatusTone(request.status)}">${escapeHtml(
              request.status,
            )}</span>
          </div>
          <div class="request-card-title">${escapeHtml(request.label)}</div>
          <div class="request-card-url">${escapeHtml(truncateUrl(request.url))}</div>
          <div class="request-card-meta">
            <span>${escapeHtml(request.durationMs)} ms</span>
            <span>${escapeHtml(getResponseKind(request))}</span>
          </div>
        </button>
      `;
    })
    .join("");
}

function renderDetailTabs() {
  for (const button of detailTabs.querySelectorAll("[data-detail-tab]")) {
    button.classList.toggle(
      "is-active",
      button.dataset.detailTab === state.detailTab,
    );
  }
}

function renderSnippetTabs() {
  for (const button of snippetTabs.querySelectorAll("[data-snippet-tab]")) {
    button.classList.toggle(
      "is-active",
      button.dataset.snippetTab === state.snippetTab,
    );
  }
}

function renderDetails(selectedRequest) {
  if (!selectedRequest) {
    detailTitle.textContent = "Select a request";
    detailUrl.textContent = "";
    detailMeta.innerHTML = "";
    detailContent.textContent =
      "Select a request to inspect headers, payload and response.";
    return;
  }

  detailTitle.textContent = selectedRequest.label;
  detailUrl.textContent = selectedRequest.url;
  detailMeta.innerHTML = `
    <span class="method-pill ${getMethodTone(selectedRequest.method)}">${escapeHtml(
      selectedRequest.method,
    )}</span>
    <span class="status-pill ${getStatusTone(selectedRequest.status)}">${escapeHtml(
      selectedRequest.status,
    )}</span>
    <span>${escapeHtml(selectedRequest.durationMs)} ms</span>
    <span>${escapeHtml(getResponseKind(selectedRequest))}</span>
  `;

  if (state.detailTab === "headers") {
    detailContent.textContent = renderHeadersView(selectedRequest);
    return;
  }

  if (state.detailTab === "payload") {
    detailContent.textContent = prettifyContent(selectedRequest.requestBody);
    return;
  }

  detailContent.textContent = prettifyContent(selectedRequest.responseBody);
}

function renderCode(selectedRequest) {
  if (!selectedRequest) {
    codeContent.textContent = "Select a request to generate code.";
    return;
  }

  codeContent.textContent = generateSnippet(selectedRequest, state.snippetTab);
}

function renderCopyFeedback(selectedRequest) {
  const feedbackState = selectedRequest ? state.copyStatus : "idle";

  copyButton.disabled = !selectedRequest || state.copyStatus === "copying";
  copyButton.textContent = getCopyButtonLabel(state.snippetTab, feedbackState);
  copyFeedback.dataset.state = selectedRequest ? feedbackState : "empty";
  copyFeedback.textContent = selectedRequest
    ? getCopyFeedbackMessage(state.snippetTab, feedbackState)
    : "Select a request to unlock clipboard export.";
}
