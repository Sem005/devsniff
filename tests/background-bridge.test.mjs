import assert from "node:assert/strict";
import { attachBackgroundBridge } from "../extension/shared/background-bridge.mjs";
import { createSessionController } from "../extension/shared/session-controller.mjs";
import {
  loginRequest,
  projectsListRequest,
} from "./fixtures/captured-requests.mjs";
import { runSuite } from "./helpers/test-harness.mjs";
import {
  createConnectedMockPort,
  createMockConnectEvent,
  createMockStorageSession,
  flushAsyncWork,
} from "./helpers/session-mocks.mjs";

export async function runBackgroundBridgeSuite() {
  return runSuite("background-bridge", [
    [
      "panel init receives the current session snapshot through the bridge",
      async () => {
        const tabId = 7;
        const storage = createMockStorageSession();
        const onConnect = createMockConnectEvent();
        const controller = createSessionController({
          now: () => 111,
          storageSession: storage.session,
        });
        const panelPort = createConnectedMockPort("devsniff-panel");

        attachBackgroundBridge(onConnect, controller);
        onConnect.emit(panelPort);
        panelPort.receiveMessage({ type: "panel:init", tabId });
        await flushAsyncWork();

        assert.equal(panelPort.messages.length, 1);
        assert.deepEqual(panelPort.messages[0], {
          type: "session:updated",
          requests: [],
          updatedAt: 111,
        });
      },
    ],
    [
      "capture:add from devtools is broadcast to the connected panel",
      async () => {
        const tabId = 8;
        const storage = createMockStorageSession();
        const onConnect = createMockConnectEvent();
        let nowValue = 100;
        const controller = createSessionController({
          now: () => nowValue,
          storageSession: storage.session,
        });
        const panelPort = createConnectedMockPort("devsniff-panel");
        const devtoolsPort = createConnectedMockPort("devsniff-devtools");

        attachBackgroundBridge(onConnect, controller);
        onConnect.emit(panelPort);
        onConnect.emit(devtoolsPort);

        panelPort.receiveMessage({ type: "panel:init", tabId });
        devtoolsPort.receiveMessage({ type: "devtools:init", tabId });
        await flushAsyncWork();

        nowValue = 101;
        devtoolsPort.receiveMessage({
          type: "capture:add",
          tabId,
          request: loginRequest,
        });
        await flushAsyncWork();

        assert.deepEqual(panelPort.messages.at(-1), {
          type: "session:updated",
          requests: [loginRequest],
          updatedAt: 101,
        });
      },
    ],
    [
      "session:get responds with the current session to the requesting panel",
      async () => {
        const tabId = 9;
        const storage = createMockStorageSession();
        const onConnect = createMockConnectEvent();
        const controller = createSessionController({
          now: () => 222,
          storageSession: storage.session,
        });
        const panelPort = createConnectedMockPort("devsniff-panel");
        const devtoolsPort = createConnectedMockPort("devsniff-devtools");

        attachBackgroundBridge(onConnect, controller);
        onConnect.emit(panelPort);
        onConnect.emit(devtoolsPort);

        devtoolsPort.receiveMessage({ type: "devtools:init", tabId });
        panelPort.receiveMessage({ type: "panel:init", tabId });
        await flushAsyncWork();

        devtoolsPort.receiveMessage({
          type: "capture:add",
          tabId,
          request: projectsListRequest,
        });
        await flushAsyncWork();

        panelPort.receiveMessage({ type: "session:get", tabId });
        await flushAsyncWork();

        assert.deepEqual(panelPort.messages.at(-1), {
          type: "session:updated",
          requests: [projectsListRequest],
          updatedAt: 222,
        });
      },
    ],
    [
      "session:clear empties the active session and broadcasts the reset",
      async () => {
        const tabId = 10;
        const storage = createMockStorageSession();
        const onConnect = createMockConnectEvent();
        let nowValue = 300;
        const controller = createSessionController({
          now: () => nowValue,
          storageSession: storage.session,
        });
        const panelPort = createConnectedMockPort("devsniff-panel");
        const devtoolsPort = createConnectedMockPort("devsniff-devtools");

        attachBackgroundBridge(onConnect, controller);
        onConnect.emit(panelPort);
        onConnect.emit(devtoolsPort);

        panelPort.receiveMessage({ type: "panel:init", tabId });
        devtoolsPort.receiveMessage({ type: "devtools:init", tabId });
        await flushAsyncWork();

        devtoolsPort.receiveMessage({
          type: "capture:add",
          tabId,
          request: loginRequest,
        });
        await flushAsyncWork();

        nowValue = 301;
        panelPort.receiveMessage({ type: "session:clear", tabId });
        await flushAsyncWork();

        assert.deepEqual(panelPort.messages.at(-1), {
          type: "session:updated",
          requests: [],
          updatedAt: 301,
        });
      },
    ],
    [
      "disconnecting the panel stops future broadcasts to that port",
      async () => {
        const tabId = 11;
        const storage = createMockStorageSession();
        const onConnect = createMockConnectEvent();
        const controller = createSessionController({
          now: () => 400,
          storageSession: storage.session,
        });
        const panelPort = createConnectedMockPort("devsniff-panel");
        const devtoolsPort = createConnectedMockPort("devsniff-devtools");

        attachBackgroundBridge(onConnect, controller);
        onConnect.emit(panelPort);
        onConnect.emit(devtoolsPort);

        panelPort.receiveMessage({ type: "panel:init", tabId });
        devtoolsPort.receiveMessage({ type: "devtools:init", tabId });
        await flushAsyncWork();

        panelPort.disconnect();
        devtoolsPort.receiveMessage({
          type: "capture:add",
          tabId,
          request: loginRequest,
        });
        await flushAsyncWork();

        assert.equal(panelPort.messages.length, 1);
      },
    ],
    [
      "disconnecting the devtools port clears persisted session state for the tab",
      async () => {
        const tabId = 12;
        const storage = createMockStorageSession();
        const onConnect = createMockConnectEvent();
        const controller = createSessionController({
          now: () => 500,
          storageSession: storage.session,
        });
        const panelPort = createConnectedMockPort("devsniff-panel");
        const devtoolsPort = createConnectedMockPort("devsniff-devtools");
        const nextPanelPort = createConnectedMockPort("devsniff-panel");

        attachBackgroundBridge(onConnect, controller);
        onConnect.emit(panelPort);
        onConnect.emit(devtoolsPort);

        panelPort.receiveMessage({ type: "panel:init", tabId });
        devtoolsPort.receiveMessage({ type: "devtools:init", tabId });
        await flushAsyncWork();

        devtoolsPort.receiveMessage({
          type: "capture:add",
          tabId,
          request: loginRequest,
        });
        await flushAsyncWork();

        devtoolsPort.disconnect();
        await flushAsyncWork();

        onConnect.emit(nextPanelPort);
        nextPanelPort.receiveMessage({ type: "panel:init", tabId });
        await flushAsyncWork();

        assert.deepEqual(storage.calls.remove, ["devsniff:session:12"]);
        assert.deepEqual(nextPanelPort.messages.at(-1), {
          type: "session:updated",
          requests: [],
          updatedAt: 500,
        });
      },
    ],
  ]);
}
