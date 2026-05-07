import { createCapturedRequest } from "./shared/request-utils.mjs";
import { detectLocale, getPanelMessages } from "./shared/panel-i18n.mjs";

const tabId = chrome.devtools.inspectedWindow.tabId;
const bridgePort = chrome.runtime.connect({ name: "devsniff-devtools" });
const locale = detectLocale();
const messages = getPanelMessages(locale);

bridgePort.postMessage({
  type: "devtools:init",
  tabId,
});

chrome.devtools.panels.create(
  "DevSniff",
  "icons/icon-16.png",
  `panel.html?tabId=${tabId}`,
  () => {},
);

let requestSequence = 0;

chrome.devtools.network.onRequestFinished.addListener(async (harEntry) => {
  try {
    const capturedRequest = await createCapturedRequest(
      harEntry,
      `${tabId}-${requestSequence}`,
      {
        fallbackLabel: messages.requests.fallbackLabel,
      },
    );

    requestSequence += 1;

    bridgePort.postMessage({
      type: "capture:add",
      tabId,
      request: capturedRequest,
    });
  } catch (error) {
    console.warn("[DevSniff] Capture failed", error);
  }
});
