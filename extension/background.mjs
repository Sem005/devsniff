const sessions = new Map();
const panelPortsByTab = new Map();
const devtoolsPortsByTab = new Map();

function ensureSession(tabId) {
  if (!sessions.has(tabId)) {
    sessions.set(tabId, {
      requests: [],
      updatedAt: Date.now(),
    });
  }

  return sessions.get(tabId);
}

function getPanelPorts(tabId) {
  if (!panelPortsByTab.has(tabId)) {
    panelPortsByTab.set(tabId, new Set());
  }

  return panelPortsByTab.get(tabId);
}

function broadcastSession(tabId) {
  const session = ensureSession(tabId);
  const ports = getPanelPorts(tabId);

  for (const port of ports) {
    try {
      port.postMessage({
        type: "session:updated",
        requests: session.requests,
        updatedAt: session.updatedAt,
      });
    } catch (error) {
      console.warn("[DevSniff] Unable to sync panel session", error);
    }
  }
}

function registerPanelPort(tabId, port) {
  getPanelPorts(tabId).add(port);
  port.postMessage({
    type: "session:updated",
    requests: ensureSession(tabId).requests,
    updatedAt: ensureSession(tabId).updatedAt,
  });
}

function unregisterPanelPort(tabId, port) {
  const ports = panelPortsByTab.get(tabId);

  if (!ports) {
    return;
  }

  ports.delete(port);

  if (ports.size === 0) {
    panelPortsByTab.delete(tabId);
  }
}

function registerDevtoolsPort(tabId, port) {
  devtoolsPortsByTab.set(tabId, port);
  ensureSession(tabId);
}

function unregisterDevtoolsPort(tabId, port) {
  if (devtoolsPortsByTab.get(tabId) !== port) {
    return;
  }

  devtoolsPortsByTab.delete(tabId);
  sessions.delete(tabId);
  panelPortsByTab.delete(tabId);
}

function addCapturedRequest(tabId, request) {
  const session = ensureSession(tabId);
  session.requests = [request, ...session.requests].slice(0, 300);
  session.updatedAt = Date.now();
  broadcastSession(tabId);
}

function clearSession(tabId) {
  const session = ensureSession(tabId);
  session.requests = [];
  session.updatedAt = Date.now();
  broadcastSession(tabId);
}

chrome.runtime.onConnect.addListener((port) => {
  let tabId = null;

  port.onMessage.addListener((message) => {
    if (!message || typeof message !== "object") {
      return;
    }

    switch (message.type) {
      case "devtools:init":
        tabId = message.tabId;
        registerDevtoolsPort(tabId, port);
        break;
      case "panel:init":
        tabId = message.tabId;
        registerPanelPort(tabId, port);
        break;
      case "capture:add":
        addCapturedRequest(message.tabId, message.request);
        break;
      case "session:get":
        tabId = message.tabId;
        port.postMessage({
          type: "session:updated",
          requests: ensureSession(tabId).requests,
          updatedAt: ensureSession(tabId).updatedAt,
        });
        break;
      case "session:clear":
        clearSession(message.tabId);
        break;
      default:
        break;
    }
  });

  port.onDisconnect.addListener(() => {
    if (tabId === null) {
      return;
    }

    if (port.name === "devsniff-panel") {
      unregisterPanelPort(tabId, port);
      return;
    }

    if (port.name === "devsniff-devtools") {
      unregisterDevtoolsPort(tabId, port);
    }
  });
});
