function createSessionUpdatedMessage(session) {
  return {
    type: "session:updated",
    requests: session.requests,
    updatedAt: session.updatedAt,
  };
}

export function handleBackgroundPort(port, sessionController) {
  let tabId = null;

  port.onMessage.addListener((message) => {
    if (!message || typeof message !== "object") {
      return;
    }

    void (async () => {
      switch (message.type) {
        case "devtools:init":
          tabId = message.tabId;
          await sessionController.registerDevtoolsPort(tabId, port);
          break;
        case "panel:init":
          tabId = message.tabId;
          await sessionController.registerPanelPort(tabId, port);
          break;
        case "capture:add":
          await sessionController.addCapturedRequest(message.tabId, message.request);
          break;
        case "session:get":
          tabId = message.tabId;
          {
            const session = await sessionController.ensureSession(tabId);
            port.postMessage(createSessionUpdatedMessage(session));
          }
          break;
        case "session:clear":
          await sessionController.clearSession(message.tabId);
          break;
        default:
          break;
      }
    })();
  });

  port.onDisconnect.addListener(() => {
    if (tabId === null) {
      return;
    }

    if (port.name === "devsniff-panel") {
      sessionController.unregisterPanelPort(tabId, port);
      return;
    }

    if (port.name === "devsniff-devtools") {
      void sessionController.unregisterDevtoolsPort(tabId, port);
    }
  });
}

export function attachBackgroundBridge(onConnectEvent, sessionController) {
  onConnectEvent.addListener((port) => {
    handleBackgroundPort(port, sessionController);
  });
}
