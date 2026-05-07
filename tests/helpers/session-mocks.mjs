export function createMockStorageSession(initialState = {}) {
  const state = new Map(Object.entries(initialState));
  const calls = {
    get: [],
    remove: [],
    set: [],
  };

  return {
    calls,
    state,
    session: {
      async get(key) {
        calls.get.push(key);
        return {
          [key]: state.get(key),
        };
      },
      async set(value) {
        calls.set.push(value);

        for (const [key, nextValue] of Object.entries(value)) {
          state.set(key, nextValue);
        }
      },
      async remove(key) {
        calls.remove.push(key);
        state.delete(key);
      },
    },
  };
}

export function createMockPort({ shouldThrow = false } = {}) {
  return {
    messages: [],
    postMessage(message) {
      if (shouldThrow) {
        throw new Error("Port postMessage failed.");
      }

      this.messages.push(message);
    },
  };
}

export function createMockConnectEvent() {
  const listeners = [];

  return {
    addListener(listener) {
      listeners.push(listener);
    },
    emit(port) {
      for (const listener of listeners) {
        listener(port);
      }
    },
  };
}

export function createConnectedMockPort(name, { shouldThrow = false } = {}) {
  const messageListeners = [];
  const disconnectListeners = [];

  return {
    name,
    messages: [],
    onDisconnect: {
      addListener(listener) {
        disconnectListeners.push(listener);
      },
    },
    onMessage: {
      addListener(listener) {
        messageListeners.push(listener);
      },
    },
    postMessage(message) {
      if (shouldThrow) {
        throw new Error("Port postMessage failed.");
      }

      this.messages.push(message);
    },
    receiveMessage(message) {
      for (const listener of messageListeners) {
        listener(message);
      }
    },
    disconnect() {
      for (const listener of disconnectListeners) {
        listener();
      }
    },
  };
}

export async function flushAsyncWork() {
  await Promise.resolve();
  await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await Promise.resolve();
}
