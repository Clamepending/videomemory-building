import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { VideoMemoryService } from "../tools/videomemory-service.js";

function createFetch(responses = []) {
  const calls = [];
  const fetchImpl = async (url, options = {}) => {
    calls.push({ url, options });
    const next = responses.shift() || { ok: true, status: 200, body: {} };
    return {
      ok: next.ok ?? true,
      status: next.status || 200,
      async json() {
        return next.body;
      },
      async text() {
        return JSON.stringify(next.body);
      },
    };
  };
  fetchImpl.calls = calls;
  return fetchImpl;
}

function createSessionManager(initialSessions = []) {
  const sessions = new Map(initialSessions.map((session) => [session.id, { ...session }]));
  const createdSessions = [];
  const writes = [];

  return {
    createdSessions,
    sessions,
    writes,
    createSession(input) {
      const session = {
        id: `created-${createdSessions.length + 1}`,
        name: input.name,
        providerId: input.providerId,
        providerLabel: input.providerId,
        cwd: input.cwd || process.cwd(),
        status: "running",
      };
      sessions.set(session.id, session);
      createdSessions.push(session);
      return session;
    },
    getSession(sessionId) {
      return sessions.get(sessionId) || null;
    },
    write(sessionId, input) {
      if (!sessions.has(sessionId)) {
        return false;
      }
      writes.push({ sessionId, input });
      return true;
    },
  };
}

test("standalone VideoMemory runtime creates monitors and wakes the caller session", async () => {
  const stateDir = await mkdtemp(path.join(os.tmpdir(), "videomemory-building-service-"));
  const fetchImpl = createFetch([{ body: { status: "success", task_id: "42", io_id: "net0" } }]);
  const sessionManager = createSessionManager([
    { id: "session-parent", providerId: "codex", status: "running", cwd: stateDir },
  ]);
  const service = new VideoMemoryService({
    defaultProviderId: "codex",
    fetchImpl,
    sessionManager,
    settings: {
      videoMemoryBaseUrl: "http://127.0.0.1:5050",
      videoMemoryEnabled: true,
      videoMemoryProviderId: "codex",
    },
    stateDir,
  });

  try {
    await service.initialize();
    service.setServerBaseUrl("http://127.0.0.1:4123");

    const monitor = await service.createMonitor({
      action: "Tell me what changed and decide whether to keep working.",
      callerSessionId: "session-parent",
      cwd: stateDir,
      includeFrame: true,
      includeVideo: true,
      ioId: "net0",
      providerId: "codex",
      trigger: "When a person enters the room",
    });

    assert.equal(monitor.taskId, "42");
    assert.equal(monitor.sessionId, "session-parent");
    assert.equal(fetchImpl.calls[0].url, "http://127.0.0.1:5050/api/tasks");

    const result = await service.handleWebhook({
      headers: { authorization: `Bearer ${service.webhookToken}` },
      body: {
        event_type: "task_update",
        idempotency_key: "evt-1",
        io_id: "net0",
        note: "A person in a blue jacket entered from the left.",
        note_frame_api_url: "http://127.0.0.1:5050/api/task-note-frame/7",
        task_id: "42",
      },
    });

    assert.equal(result.status, "delivered");
    assert.equal(result.sessionId, "session-parent");
    assert.equal(sessionManager.writes.length, 1);
    assert.match(sessionManager.writes[0].input, /VideoMemory monitor triggered/);

    const store = JSON.parse(await readFile(path.join(stateDir, "videomemory-monitors.json"), "utf8"));
    assert.equal(store.monitors[0].wakeCount, 1);
  } finally {
    await rm(stateDir, { recursive: true, force: true });
  }
});

test("standalone VideoMemory runtime surfaces camera permission webhook failures", async () => {
  const stateDir = await mkdtemp(path.join(os.tmpdir(), "videomemory-building-permission-"));
  const fetchImpl = createFetch([{ body: { task_id: "88" } }]);
  const sessionManager = createSessionManager([
    { id: "session-parent", providerId: "codex", status: "running", cwd: stateDir },
  ]);
  const service = new VideoMemoryService({
    defaultProviderId: "codex",
    fetchImpl,
    sessionManager,
    settings: {
      videoMemoryBaseUrl: "http://127.0.0.1:5050",
      videoMemoryEnabled: true,
    },
    stateDir,
  });

  try {
    await service.initialize();
    await service.createMonitor({
      callerSessionId: "session-parent",
      ioId: "0",
      providerId: "codex",
      trigger: "When the camera sees a person",
    });

    const result = await service.handleWebhook({
      headers: { authorization: `Bearer ${service.webhookToken}` },
      body: {
        event_id: "evt-camera-permission",
        note: "Camera access denied. Please grant camera permissions in System Settings.",
        task_id: "88",
      },
    });

    assert.equal(result.status, "blocked");
    assert.equal(result.reason, "camera_permission");
    assert.equal(sessionManager.writes.length, 0);
    assert.equal(service.getStatus().cameraPermissionIssue, true);
  } finally {
    await rm(stateDir, { recursive: true, force: true });
  }
});

test("standalone VideoMemory runtime refreshes device inventory", async () => {
  const stateDir = await mkdtemp(path.join(os.tmpdir(), "videomemory-building-devices-"));
  const fetchImpl = createFetch([
    {
      body: {
        devices: [
          { io_id: "net0", name: "Desk camera", status: "online" },
          { id: "net1", displayName: "Door camera", type: "camera" },
        ],
      },
    },
  ]);
  const service = new VideoMemoryService({
    fetchImpl,
    remoteDeviceRefreshIntervalMs: 0,
    sessionManager: createSessionManager(),
    settings: {
      videoMemoryBaseUrl: "http://127.0.0.1:5050",
      videoMemoryEnabled: true,
    },
    stateDir,
  });

  try {
    await service.initialize();
    await service.refreshRemoteDevices({ force: true });

    assert.equal(fetchImpl.calls[0].url, "http://127.0.0.1:5050/api/devices");
    const status = service.getStatus();
    assert.equal(status.deviceCount, 2);
    assert.equal(status.devicesKnown, true);
    assert.deepEqual(status.devices.map((device) => device.ioId), ["net0", "net1"]);
  } finally {
    await rm(stateDir, { recursive: true, force: true });
  }
});
