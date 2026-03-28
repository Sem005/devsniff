import { createCapturedRequest } from "./shared/request-utils.mjs";

const tabId = chrome.devtools.inspectedWindow.tabId;
const bridgePort = chrome.runtime.connect({ name: "devsniff-devtools" });

bridgePort.postMessage({
  type: "devtools:init",
  tabId,
});

chrome.devtools.panels.create(
  "DevSniff",
  "",
  `panel.html?tabId=${tabId}`,
  () => {},
);

let requestSequence = 0;

chrome.devtools.network.onRequestFinished.addListener(async (harEntry) => {
  try {
    const capturedRequest = await createCapturedRequest(
      harEntry,
      `${tabId}-${requestSequence}`,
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
