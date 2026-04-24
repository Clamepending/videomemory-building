import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

test("standalone vr-videomemory helper prints help", async () => {
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const { stdout } = await execFileAsync(process.execPath, [path.join(repoRoot, "bin", "vr-videomemory"), "--help"]);
  assert.match(stdout, /Create and manage VideoMemory monitors/);
  assert.match(stdout, /--io-id <id>/);
});
