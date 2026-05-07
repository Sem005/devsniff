import { generateSnippet } from "./shared/codegen.mjs";
import {
  COPY_FEEDBACK_RESET_MS,
  copyTextToClipboard,
  getCopyButtonLabel,
  getCopyFeedbackMessage,
} from "./shared/clipboard-utils.mjs";
import {
  detectLocale,
  getPanelMessages,
  interpolate,
} from "./shared/panel-i18n.mjs";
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

const locale = detectLocale();
const messages = getPanelMessages(locale);

const searchInput = document.querySelector("#searchInput");
const methodFilter = document.querySelector("#methodFilter");
const apiOnlyToggle = document.querySelector("#apiOnlyToggle");
const clearButton = document.querySelector("#clearButton");
const bridgeState = document.querySelector("#bridgeState");
const heroTitle = document.querySelector("#heroTitle");
const heroCopy = document.querySelector("#heroCopy");
const capturedLabel = document.querySelector("#capturedLabel");
const capturedHelper = document.querySelector("#capturedHelper");
const visibleLabel = document.querySelector("#visibleLabel");
const visibleHelper = document.querySelector("#visibleHelper");
const headersLabel = document.querySelector("#headersLabel");
const headersHelper = document.querySelector("#headersHelper");
const searchLabel = document.querySelector("#searchLabel");
const methodLabel = document.querySelector("#methodLabel");
const apiOnlyLabel = document.querySelector("#apiOnlyLabel");
const feedKicker = document.querySelector("#feedKicker");
const feedTitle = document.querySelector("#feedTitle");
const detailsKicker = document.querySelector("#detailsKicker");
const codegenKicker = document.querySelector("#codegenKicker");
const codegenTitle = document.querySelector("#codegenTitle");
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
  connected: null,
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

document.documentElement.lang = locale;
document.title = messages.documentTitle;

setStaticText();
renderStaticOptions();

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

function setStaticText() {
  heroTitle.textContent = messages.hero.title;
  heroCopy.textContent = messages.hero.copy;
  bridgeState.textContent = messages.hero.bridgeConnecting;
  capturedLabel.textContent = messages.metrics.captured.label;
  capturedHelper.textContent = messages.metrics.captured.helper;
  visibleLabel.textContent = messages.metrics.visible.label;
  visibleHelper.textContent = messages.metrics.visible.helper;
  headersLabel.textContent = messages.metrics.headers.label;
  headersHelper.textContent = messages.metrics.headers.helper;
  searchLabel.textContent = messages.toolbar.searchLabel;
  searchInput.placeholder = messages.toolbar.searchPlaceholder;
  methodLabel.textContent = messages.toolbar.methodLabel;
  apiOnlyLabel.textContent = messages.toolbar.apiOnly;
  clearButton.textContent = messages.toolbar.clear;
  feedKicker.textContent = messages.feed.kicker;
  feedTitle.textContent = messages.feed.title;
  detailsKicker.textContent = messages.details.kicker;
  codegenKicker.textContent = messages.codegen.kicker;
  codegenTitle.textContent = messages.codegen.title;
}

function renderStaticOptions() {
  methodFilter.innerHTML = METHOD_OPTIONS.map((method) => {
    return `<option value="${method}">${escapeHtml(getMethodOptionLabel(method))}</option>`;
  }).join("");

  detailTabs.innerHTML = DETAIL_TABS.map((tab) => {
    return `<button class="tab-button" data-detail-tab="${tab}" type="button">${escapeHtml(
      messages.details.tabs[tab] ?? tab,
    )}</button>`;
  }).join("");

  snippetTabs.innerHTML = SNIPPET_FORMATS.map((format) => {
    return `<button class="tab-button" data-snippet-tab="${format}" type="button">${escapeHtml(
      getFormatLabel(format),
    )}</button>`;
  }).join("");
}

function getMethodOptionLabel(method) {
  if (method === "ALL") {
    return messages.toolbar.methodAll;
  }

  return method;
}

function getFormatLabel(format) {
  return messages.codegen.formats[format] ?? format;
}

function getResponseKindLabel(request) {
  const kind = getResponseKind(request).toLowerCase();
  return messages.responseKind[kind] ?? kind;
}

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
  requestSummary.textContent = interpolate(messages.feed.summaryVisible, {
    count: visibleRequests.length,
  });

  renderBridgeState();
  renderRequestFeed(visibleRequests);
  renderDetailTabs();
  renderSnippetTabs();
  renderDetails(selectedRequest);
  renderCode(selectedRequest);
  renderCopyFeedback(selectedRequest);
}

function renderBridgeState() {
  if (state.connected === true) {
    bridgeState.dataset.state = "online";
    bridgeState.textContent = interpolate(messages.hero.bridgeLive, { tabId });
    return;
  }

  if (state.connected === false) {
    bridgeState.dataset.state = "offline";
    bridgeState.textContent = messages.hero.bridgeOffline;
    return;
  }

  bridgeState.dataset.state = "connecting";
  bridgeState.textContent = messages.hero.bridgeConnecting;
}

function renderRequestFeed(visibleRequests) {
  if (!visibleRequests.length) {
    requestList.innerHTML = `<div class="empty-state">${escapeHtml(
      messages.feed.emptyFiltered,
    )}</div>`;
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
            <span>${escapeHtml(getResponseKindLabel(request))}</span>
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
    detailTitle.textContent = messages.details.emptyTitle;
    detailUrl.textContent = "";
    detailMeta.innerHTML = "";
    detailContent.textContent = messages.details.emptyBody;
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
    <span>${escapeHtml(getResponseKindLabel(selectedRequest))}</span>
  `;

  if (state.detailTab === "headers") {
    detailContent.textContent = renderHeadersView(
      selectedRequest,
      messages.details.headersBlock,
    );
    return;
  }

  if (state.detailTab === "payload") {
    detailContent.textContent = prettifyContent(
      selectedRequest.requestBody,
      messages.details.noContent,
    );
    return;
  }

  detailContent.textContent = prettifyContent(
    selectedRequest.responseBody,
    messages.details.noContent,
  );
}

function renderCode(selectedRequest) {
  if (!selectedRequest) {
    codeContent.textContent = messages.codegen.empty;
    return;
  }

  codeContent.textContent = generateSnippet(selectedRequest, state.snippetTab);
}

function renderCopyFeedback(selectedRequest) {
  const feedbackState = selectedRequest ? state.copyStatus : "idle";
  const formatLabel = getFormatLabel(state.snippetTab);

  copyButton.disabled = !selectedRequest || state.copyStatus === "copying";
  copyButton.textContent = getCopyButtonLabel(
    formatLabel,
    feedbackState,
    messages.copy.button,
  );
  copyFeedback.dataset.state = selectedRequest ? feedbackState : "empty";
  copyFeedback.textContent = selectedRequest
    ? getCopyFeedbackMessage(
        formatLabel,
        feedbackState,
        messages.copy.message,
      )
    : messages.codegen.unlock;
}
