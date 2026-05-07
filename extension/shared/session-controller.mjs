export const DEFAULT_SESSION_LIMIT = 300;

export function createEmptySession(now = Date.now) {
  return {
    requests: [],
    updatedAt: now(),
  };
}

export function getSessionStorageKey(tabId) {
  return `devsniff:session:${tabId}`;
}

function createSessionUpdatedMessage(session) {
  return {
    type: "session:updated",
    requests: session.requests,
    updatedAt: session.updatedAt,
  };
}

export function createSessionController({
  storageSession,
  now = Date.now,
  onWarn = () => {},
  sessionLimit = DEFAULT_SESSION_LIMIT,
}) {
  if (!storageSession) {
    throw new Error("A storageSession implementation is required.");
  }

  const panelPortsByTab = new Map();
  const devtoolsPortsByTab = new Map();
  const pendingSessionLoads = new Map();
  const sessions = new Map();

  async function loadStoredSession(tabId) {
    const key = getSessionStorageKey(tabId);

    try {
      const result = await storageSession.get(key);
      return result[key] ?? null;
    } catch (error) {
      onWarn("[DevSniff] Unable to load a persisted session", error);
      return null;
    }
  }

  async function persistSession(tabId) {
    const session = sessions.get(tabId);

    if (!session) {
      return;
    }

    try {
      await storageSession.set({
        [getSessionStorageKey(tabId)]: session,
      });
    } catch (error) {
      onWarn("[DevSniff] Unable to persist the session", error);
    }
  }

  async function removePersistedSession(tabId) {
    try {
      await storageSession.remove(getSessionStorageKey(tabId));
    } catch (error) {
      onWarn("[DevSniff] Unable to remove the persisted session", error);
    }
  }

  async function ensureSession(tabId) {
    if (!sessions.has(tabId)) {
      if (!pendingSessionLoads.has(tabId)) {
        pendingSessionLoads.set(
          tabId,
          (async () => {
            const storedSession = await loadStoredSession(tabId);
            const session = storedSession ?? createEmptySession(now);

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
        port.postMessage(createSessionUpdatedMessage(session));
      } catch (error) {
        onWarn("[DevSniff] Unable to sync panel session", error);
      }
    }
  }

  async function registerPanelPort(tabId, port) {
    getPanelPorts(tabId).add(port);

    const session = await ensureSession(tabId);
    port.postMessage(createSessionUpdatedMessage(session));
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

    session.requests = [request, ...session.requests].slice(0, sessionLimit);
    session.updatedAt = now();

    await persistSession(tabId);
    await broadcastSession(tabId);
  }

  async function clearSession(tabId) {
    const session = await ensureSession(tabId);

    session.requests = [];
    session.updatedAt = now();

    await persistSession(tabId);
    await broadcastSession(tabId);
  }

  return {
    addCapturedRequest,
    broadcastSession,
    clearSession,
    ensureSession,
    registerDevtoolsPort,
    registerPanelPort,
    unregisterDevtoolsPort,
    unregisterPanelPort,
  };
}
