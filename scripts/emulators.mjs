import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { root, projectId, sessionFile, assertPortsFree, assertLocalEmulators } from './local-services.mjs';

const require = createRequire(import.meta.url);
const config = path.join(root, 'infra/firebase/firebase.emulators.json');
const data = path.join(root, '.local/firebase-data');
const env = { ...process.env, XDG_CONFIG_HOME: path.join(root, '.local/firebase-cli'), FIREBASE_EMULATORS_PATH: path.join(root, '.cache/firebase-emulators') };
for (const key of Object.keys(env)) if (/^(GOOGLE_|GCLOUD_|CLOUDSDK_|FIREBASE_TOKEN$)/.test(key)) delete env[key];

async function main() {
  const action = process.argv[2];
  if (action && action !== 'export') throw new Error('Usage: pnpm emulators | pnpm emulators:export');
  const bin = require.resolve('firebase-tools/lib/bin/firebase.js');
  const args = ['--project', projectId, '--config', config];
  if (action === 'export') {
    await assertLocalEmulators();
    args.unshift('emulators:export', data, '--force');
    env.FIREBASE_EMULATOR_HUB = '127.0.0.1:4401';
  } else {
    await assertPortsFree();
    await fs.mkdir(path.dirname(sessionFile), { recursive: true });
    args.unshift('emulators:start', '--only', 'auth,firestore');
    args.push(`--export-on-exit=${data}`);
    try { await fs.access(path.join(data, 'firebase-export-metadata.json')); args.push(`--import=${data}`); }
    catch { /* A new local environment starts without imported data. */ }
  }
  const child = spawn(process.execPath, [bin, ...args], { cwd: root, env, stdio: 'inherit' });
  if (!action) await fs.writeFile(sessionFile, JSON.stringify({ projectId, pid: child.pid }) + '\n');
  child.on('error', error => { console.error(error.message); process.exitCode = 1; });
  child.on('exit', async code => {
    if (!action) await fs.rm(sessionFile, { force: true });
    process.exitCode = code ?? 1;
  });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
