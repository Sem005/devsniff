import { attachBackgroundBridge } from "./shared/background-bridge.mjs";
import { createSessionController } from "./shared/session-controller.mjs";

const sessionController = createSessionController({
  storageSession: chrome.storage.session,
  onWarn(message, error) {
    console.warn(message, error);
  },
});

attachBackgroundBridge(chrome.runtime.onConnect, sessionController);
