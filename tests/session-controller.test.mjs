import assert from "node:assert/strict";
import {
  createSessionController,
  getSessionStorageKey,
} from "../extension/shared/session-controller.mjs";
import {
  loginRequest,
  projectsListRequest,
} from "./fixtures/captured-requests.mjs";
import { runSuite } from "./helpers/test-harness.mjs";
import {
  createMockPort,
  createMockStorageSession,
} from "./helpers/session-mocks.mjs";

export async function runSessionControllerSuite() {
  return runSuite("session-controller", [
    [
      "ensureSession loads persisted data only once for concurrent calls",
      async () => {
        const tabId = 12;
        const persistedSession = {
          requests: [projectsListRequest],
          updatedAt: 100,
        };
        const storage = createMockStorageSession({
          [getSessionStorageKey(tabId)]: persistedSession,
        });
        const controller = createSessionController({
          storageSession: storage.session,
        });

        const [firstSession, secondSession] = await Promise.all([
          controller.ensureSession(tabId),
          controller.ensureSession(tabId),
        ]);

        assert.equal(storage.calls.get.length, 1);
        assert.equal(storage.calls.set.length, 0);
        assert.equal(firstSession, secondSession);
        assert.deepEqual(firstSession.requests, [projectsListRequest]);
      },
    ],
    [
      "registerPanelPort immediately sends the current session snapshot",
      async () => {
        const tabId = 8;
        const persistedSession = {
          requests: [loginRequest],
          updatedAt: 321,
        };
        const storage = createMockStorageSession({
          [getSessionStorageKey(tabId)]: persistedSession,
        });
        const port = createMockPort();
        const controller = createSessionController({
          storageSession: storage.session,
        });

        await controller.registerPanelPort(tabId, port);

        assert.equal(port.messages.length, 1);
        assert.deepEqual(port.messages[0], {
          type: "session:updated",
          requests: [loginRequest],
          updatedAt: 321,
        });
      },
    ],
    [
      "addCapturedRequest prepends items, enforces the session limit and broadcasts to panels",
      async () => {
        const tabId = 21;
        const storage = createMockStorageSession();
        const port = createMockPort();
        let nowValue = 1000;
        const controller = createSessionController({
          now: () => nowValue,
          sessionLimit: 2,
          storageSession: storage.session,
        });

        await controller.registerPanelPort(tabId, port);

        await controller.addCapturedRequest(tabId, {
          ...projectsListRequest,
          id: "first",
        });
        nowValue = 1001;
        await controller.addCapturedRequest(tabId, {
          ...loginRequest,
          id: "second",
        });
        nowValue = 1002;
        await controller.addCapturedRequest(tabId, {
          ...projectsListRequest,
          id: "third",
        });

        const session = await controller.ensureSession(tabId);

        assert.deepEqual(
          session.requests.map((request) => request.id),
          ["third", "second"],
        );
        assert.equal(session.updatedAt, 1002);
        assert.deepEqual(
          port.messages.at(-1).requests.map((request) => request.id),
          ["third", "second"],
        );
        assert.equal(storage.calls.set.length >= 4, true);
      },
    ],
    [
      "clearSession empties requests and broadcasts the new state",
      async () => {
        const tabId = 34;
        const storage = createMockStorageSession();
        const port = createMockPort();
        const controller = createSessionController({
          now: () => 444,
          storageSession: storage.session,
        });

        await controller.registerPanelPort(tabId, port);
        await controller.addCapturedRequest(tabId, projectsListRequest);
        await controller.clearSession(tabId);

        const session = await controller.ensureSession(tabId);

        assert.deepEqual(session.requests, []);
        assert.equal(session.updatedAt, 444);
        assert.deepEqual(port.messages.at(-1), {
          type: "session:updated",
          requests: [],
          updatedAt: 444,
        });
      },
    ],
    [
      "unregisterDevtoolsPort ignores stale ports and removes persisted state for the live one",
      async () => {
        const tabId = 55;
        const storage = createMockStorageSession();
        const livePort = createMockPort();
        const stalePort = createMockPort();
        const controller = createSessionController({
          storageSession: storage.session,
        });

        await controller.registerDevtoolsPort(tabId, livePort);
        await controller.addCapturedRequest(tabId, loginRequest);

        await controller.unregisterDevtoolsPort(tabId, stalePort);
        assert.equal(storage.calls.remove.length, 0);

        await controller.unregisterDevtoolsPort(tabId, livePort);
        assert.deepEqual(storage.calls.remove, [getSessionStorageKey(tabId)]);
      },
    ],
  ]);
}
