const SESSION_LIMIT = 300;
const panelPortsByTab = new Map();
const devtoolsPortsByTab = new Map();
const pendingSessionLoads = new Map();
const sessions = new Map();

function createEmptySession() {
  return {
    requests: [],
    updatedAt: Date.now(),
  };
}

function getSessionStorageKey(tabId) {
  return `devsniff:session:${tabId}`;
}

async function loadStoredSession(tabId) {
  const key = getSessionStorageKey(tabId);

  try {
    const result = await chrome.storage.session.get(key);
    return result[key] ?? null;
  } catch (error) {
    console.warn("[DevSniff] Unable to load a persisted session", error);
    return null;
  }
}

async function persistSession(tabId) {
  const session = sessions.get(tabId);

  if (!session) {
    return;
  }

  try {
    await chrome.storage.session.set({
      [getSessionStorageKey(tabId)]: session,
    });
  } catch (error) {
    console.warn("[DevSniff] Unable to persist the session", error);
  }
}

async function removePersistedSession(tabId) {
  try {
    await chrome.storage.session.remove(getSessionStorageKey(tabId));
  } catch (error) {
    console.warn("[DevSniff] Unable to remove the persisted session", error);
  }
}

async function ensureSession(tabId) {
  if (!sessions.has(tabId)) {
    if (!pendingSessionLoads.has(tabId)) {
      pendingSessionLoads.set(
        tabId,
        (async () => {
          const storedSession = await loadStoredSession(tabId);
          const session = storedSession ?? createEmptySession();

          sessions.set(tabId, session);
          pendingSessionLoads.delete(tabId);

          if (!storedSession) {
            await persistSession(tabId);
          }

          return session;
        })(),
      );
    }

    return pendingSessionLoads.get(tabId);
  }

  return sessions.get(tabId);
}

function getPanelPorts(tabId) {
  if (!panelPortsByTab.has(tabId)) {
    panelPortsByTab.set(tabId, new Set());
  }

  return panelPortsByTab.get(tabId);
}

async function broadcastSession(tabId) {
  const session = await ensureSession(tabId);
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

async function registerPanelPort(tabId, port) {
  getPanelPorts(tabId).add(port);

  const session = await ensureSession(tabId);
  port.postMessage({
    type: "session:updated",
    requests: session.requests,
    updatedAt: session.updatedAt,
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

async function registerDevtoolsPort(tabId, port) {
  devtoolsPortsByTab.set(tabId, port);
  await ensureSession(tabId);
}

async function unregisterDevtoolsPort(tabId, port) {
  if (devtoolsPortsByTab.get(tabId) !== port) {
    return;
  }

  devtoolsPortsByTab.delete(tabId);
  pendingSessionLoads.delete(tabId);
  sessions.delete(tabId);
  panelPortsByTab.delete(tabId);
  await removePersistedSession(tabId);
}

async function addCapturedRequest(tabId, request) {
  const session = await ensureSession(tabId);

  session.requests = [request, ...session.requests].slice(0, SESSION_LIMIT);
  session.updatedAt = Date.now();

  await persistSession(tabId);
  await broadcastSession(tabId);
}

async function clearSession(tabId) {
  const session = await ensureSession(tabId);

  session.requests = [];
  session.updatedAt = Date.now();

  await persistSession(tabId);
  await broadcastSession(tabId);
}

chrome.runtime.onConnect.addListener((port) => {
  let tabId = null;

  port.onMessage.addListener((message) => {
    if (!message || typeof message !== "object") {
      return;
    }

    void (async () => {
      switch (message.type) {
        case "devtools:init":
          tabId = message.tabId;
          await registerDevtoolsPort(tabId, port);
          break;
        case "panel:init":
          tabId = message.tabId;
          await registerPanelPort(tabId, port);
          break;
        case "capture:add":
          await addCapturedRequest(message.tabId, message.request);
          break;
        case "session:get":
          tabId = message.tabId;
          {
            const session = await ensureSession(tabId);
            port.postMessage({
              type: "session:updated",
              requests: session.requests,
              updatedAt: session.updatedAt,
            });
          }
          break;
        case "session:clear":
          await clearSession(message.tabId);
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
      unregisterPanelPort(tabId, port);
      return;
    }

    if (port.name === "devsniff-devtools") {
      void unregisterDevtoolsPort(tabId, port);
    }
  });
});
