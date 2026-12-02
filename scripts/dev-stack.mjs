import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { root, ports, assertPortsFree, assertLocalEmulators, sessionFile } from './local-services.mjs';
import { prepareLocalEnvironment } from './firebase-test-environment.mjs';

const stateFile = path.join(root, '.local/dev-stack.json');
const logDirectory = path.join(root, '.local/dev-stack');
const allPorts = [3000, 3001, 9200, 9201, ...Object.values(ports)];
const composeArgs = ['--config', path.join(root, '.local/docker-cli'), 'compose', '-p', 'aso-atelier-monorepo'];
const children = new Set();
let stopping = false;
let cleanup;
let dockerStarted = false;
let emulatorsReady = false;
let emulatorPid;
let ownsState = false;
let control;

function sessionIsValid(session) {
  return session?.root === root && Number.isInteger(session.pid) && session.pid > 0 &&
    Number.isInteger(session.port) && session.port > 0 && session.port <= 65535 &&
    typeof session.token === 'string' && /^[a-f0-9]{64}$/.test(session.token);
}

async function readSession() {
  try {
    const session = JSON.parse(await fs.readFile(stateFile, 'utf8'));
    if (!sessionIsValid(session)) throw new Error('Invalid dev-stack session; refusing to control an unknown service');
    return session;
  } catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}

async function stopExisting() {
  const session = await readSession();
  if (!session) { console.log('No dev:all stack is running.'); return; }
  let response;
  try {
    response = await fetch(`http://127.0.0.1:${session.port}/stop`, {
      method: 'POST', headers: { Authorization: `Bearer ${session.token}` }, signal: AbortSignal.timeout(120000),
    });
  } catch {
    // Never kill processes by a PID read from a potentially stale file.
    throw new Error('The dev-stack supervisor is unreachable. No processes were stopped. Restart dev:all to check for a stale session.');
  }
  if (!response.ok || !(await response.json()).ok) throw new Error('Stack shutdown reported a failure; check the dev:all terminal and .local/dev-stack logs');
  console.log('Stopped Firebase, MinIO, storefront and admin. Saved emulator data and retained the MinIO volume.');
}

function ensureRunning() { if (stopping) throw new Error('Startup cancelled'); }

async function terminate(child) {
  if (child.exitCode !== null || child.signalCode !== null || !child.pid) return;
  if (process.platform === 'win32') {
    await new Promise((resolve, reject) => {
      const killer = spawn('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
      killer.once('error', reject);
      killer.once('exit', code => code === 0 || child.exitCode !== null || child.signalCode !== null ? resolve() : reject(new Error('Could not stop an owned process tree')));
    });
  } else {
    try { process.kill(-child.pid, 'SIGTERM'); } catch (error) { if (error.code !== 'ESRCH') throw error; }
    await Promise.race([child.closed, delay(3000)]);
    // Kill remaining descendants in the owned process group too.
    try { process.kill(-child.pid, 'SIGKILL'); } catch (error) { if (error.code !== 'ESRCH') throw error; }
  }
  await child.closed;
}

async function launch(name, executable, args, { cwd = root, persistent = false, cleanupTask = false } = {}) {
  const log = await fs.open(path.join(logDirectory, `${name}.log`), 'a');
  if (stopping && !cleanupTask) { await log.close(); throw new Error('Startup cancelled'); }
  const child = spawn(executable, args, {
    cwd, env: process.env, stdio: ['ignore', log.fd, log.fd], windowsHide: true, detached: true,
  });
  child.stackName = name;
  children.add(child);
  child.closed = new Promise(resolve => {
    child.once('error', () => {}); // Reported through the exit promise below.
    child.once('close', async () => { children.delete(child); await log.close(); resolve(); });
  });
  child.result = new Promise((resolve, reject) => {
    child.once('error', () => reject(new Error(`${name} could not start; check its log`)));
    child.once('exit', code => code === 0 ? resolve() : reject(new Error(`${name} exited unexpectedly; see .local/dev-stack/${name}.log`)));
  });
  // Persistent processes are supervised even after startup finishes.
  child.result.then(() => {
    if (persistent && !stopping) void fail(new Error(`${name} stopped unexpectedly`));
  }, error => { if (persistent && !stopping) void fail(error); });
  return child;
}

async function run(name, executable, args, timeout = 60000, cleanupTask = false) {
  const child = await launch(name, executable, args, { cleanupTask });
  let timer;
  try {
    await Promise.race([child.result, new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error(`${name} timed out; check its log`)), timeout);
    })]);
  } catch (error) { await terminate(child); throw error; }
  finally { clearTimeout(timer); }
  await child.closed;
}

async function waitFor(label, check, timeout = 120000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    ensureRunning();
    try { if (await check()) return; } catch { /* Service may still be starting. */ }
    await delay(1000);
  }
  throw new Error(`${label} did not become ready; see .local/dev-stack logs`);
}

async function healthy(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(2000) });
  await response.body?.cancel();
  return response.ok;
}

function shutdown() {
  if (cleanup) return cleanup;
  stopping = true;
  cleanup = (async () => {
    if (ownsState || children.size || dockerStarted) console.log('Stopping the owned local stack...');
    const errors = [];
    const attempt = async operation => { try { await operation(); } catch (error) { errors.push(error.message); } };
    // Cancel app workers and any in-progress startup commands first.
    for (const child of [...children]) if (child.stackName !== 'firebase') await attempt(() => terminate(child));
    if (emulatorsReady) await attempt(() => run('export', process.execPath, [path.join(root, 'scripts/emulators.mjs'), 'export'], 60000, true));
    for (const child of [...children]) await attempt(() => terminate(child));
    if (dockerStarted) await attempt(() => run('minio-stop', 'docker', [...composeArgs, 'stop'], 60000, true));
    if (emulatorPid) await attempt(async () => {
      let session;
      try { session = JSON.parse(await fs.readFile(sessionFile, 'utf8')); }
      catch (error) { if (error.code === 'ENOENT') return; throw error; }
      if (session.pid === emulatorPid) await fs.rm(sessionFile, { force: true });
    });
    if (ownsState) await attempt(() => fs.rm(stateFile, { force: true }));
    for (const message of errors) console.error(message);
    if (errors.length) process.exitCode = 1;
    return { ok: errors.length === 0 };
  })();
  return cleanup;
}

async function fail(error) {
  if (!stopping) console.error(error.message);
  process.exitCode = 1;
  await shutdown();
  control?.close();
}

async function start() {
  await prepareLocalEnvironment({ emulators: false });
  process.env.NODE_USE_SYSTEM_CA ??= '1';
  // Use the local Docker daemon and this repository's isolated CLI configuration.
  for (const key of ['DOCKER_HOST', 'DOCKER_CONTEXT', 'DOCKER_CONFIG']) delete process.env[key];
  const previous = await readSession();
  if (previous) {
    let alive = true;
    try { process.kill(previous.pid, 0); } catch (error) { if (error.code === 'ESRCH') alive = false; }
    if (alive) throw new Error('A dev:all session already exists. Run pnpm dev:stop first.');
    await assertPortsFree(allPorts);
    await fs.rm(stateFile);
  }
  await assertPortsFree(allPorts);
  await fs.mkdir(logDirectory, { recursive: true });
  const token = randomBytes(32).toString('hex');
  control = http.createServer(async (req, res) => {
    if (req.method !== 'POST' || req.url !== '/stop' || req.headers.authorization !== `Bearer ${token}`) {
      res.writeHead(403); res.end(); return;
    }
    const result = await shutdown();
    res.writeHead(result.ok ? 200 : 500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(result));
    control.close();
  });
  await new Promise((resolve, reject) => { control.once('error', reject); control.listen(0, '127.0.0.1', resolve); });
  await fs.writeFile(stateFile, JSON.stringify({ root, pid: process.pid, port: control.address().port, token }) + '\n', { flag: 'wx', mode: 0o600 });
  ownsState = true;
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { void shutdown().then(() => control.close()); });

  console.log('Starting Firebase emulators (logs: .local/dev-stack/firebase.log)...');
  await launch('firebase', process.execPath, [path.join(root, 'scripts/emulators.mjs')], { persistent: true });
  await waitFor('Firebase emulators', async () => { await assertLocalEmulators(); return true; });
  emulatorsReady = true;
  emulatorPid = JSON.parse(await fs.readFile(sessionFile, 'utf8')).pid;
  ensureRunning();
  console.log('Starting MinIO and initializing the local bucket...');
  dockerStarted = true;
  await run('minio', 'docker', [...composeArgs, 'up', '-d']);
  await waitFor('MinIO', () => healthy('http://127.0.0.1:9200/minio/health/live'));
  ensureRunning();
  await run('bucket', 'docker', [...composeArgs, 'wait', 'create-bucket']);
  ensureRunning();
  for (const [app, port] of [['storefront', 3000], ['admin', 3001]]) {
    const cwd = path.join(root, 'apps', app);
    const require = createRequire(path.join(cwd, 'package.json'));
    await launch(app, process.execPath, [require.resolve('next/dist/bin/next'), 'dev', '--hostname', '127.0.0.1', '--port', String(port)], { cwd, persistent: true });
  }
  console.log('Waiting for storefront and admin...');
  await Promise.all([3000, 3001].map(port => waitFor(`Application on ${port}`, () => healthy(`http://127.0.0.1:${port}`))));
  ensureRunning();
  console.log('Ready: storefront http://127.0.0.1:3000 | admin http://127.0.0.1:3001');
  console.log('Firebase UI http://127.0.0.1:4100 | MinIO console http://127.0.0.1:9201');
  console.log('Logs: .local/dev-stack/ | Stop: Ctrl+C or pnpm dev:stop in another terminal.');
}

export async function runDevStack(action) {
  try {
    if (!['start', 'stop'].includes(action)) throw new Error('Use pnpm dev:all or pnpm dev:stop');
    if (action === 'stop') await stopExisting();
    else await start();
  } catch (error) {
    if (stopping) { await shutdown(); control?.close(); }
    else await fail(error);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await runDevStack(process.argv.length === 3 ? process.argv[2] : undefined);
}
