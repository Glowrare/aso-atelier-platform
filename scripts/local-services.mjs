import fs from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const projectId = 'demo-aso-atelier-local';
export const ports = Object.freeze({ auth: 9199, firestore: 8180, ui: 4100, hub: 4401, logging: 4501, websocket: 9150 });
export const sessionFile = path.join(root, '.local/emulator-session.json');

export async function assertPortsFree(values = Object.values(ports)) {
  for (const port of values) {
    await new Promise((resolve, reject) => {
      const server = net.createServer();
      server.once('error', () => reject(new Error(`Local port ${port} is occupied; refusing to reuse an unidentified service`)));
      server.listen(port, '127.0.0.1', () => server.close(resolve));
    });
  }
}

export async function assertLocalEmulators() {
  let session;
  try { session = JSON.parse(await fs.readFile(sessionFile, 'utf8')); }
  catch { throw new Error('No owned local emulator session. Start pnpm emulators in this repository first.'); }
  if (session.projectId !== projectId || !Number.isInteger(session.pid)) throw new Error('Unexpected emulator session ownership');
  try { process.kill(session.pid, 0); }
  catch { throw new Error('The owned emulator process is not accessible or no longer running'); }
  const ownerResponse = await fetch(`http://127.0.0.1:${ports.hub}/`, { signal: AbortSignal.timeout(5000) });
  if (!ownerResponse.ok || (await ownerResponse.json()).pid !== session.pid) throw new Error('Emulator hub process does not match this repository session');
  const response = await fetch(`http://127.0.0.1:${ports.hub}/emulators`, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('Local emulator hub is unavailable');
  const services = await response.json();
  for (const name of ['auth', 'firestore']) {
    if (services[name]?.host !== '127.0.0.1' || services[name]?.port !== ports[name]) throw new Error(`Unexpected local ${name} endpoint`);
  }
  return services;
}

export function assertLocalConfiguration(env) {
  if (env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== projectId || env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR !== 'true') {
    throw new Error('Local verification requires the named demo project and Firebase emulator mode');
  }
  for (const key of ['R2_ENDPOINT', 'R2_PUBLIC_BASE_URL']) {
    if (env[key]) {
      const url = new URL(env[key]);
      if (url.protocol !== 'http:' || url.hostname !== '127.0.0.1' || url.port !== '9200') throw new Error(`${key} must use local object storage`);
    }
  }
  if (env.R2_BUCKET && env.R2_BUCKET !== 'aso-atelier-local') throw new Error('Local verification requires the dedicated bucket');
  for (const [key, value] of [['STRIPE_SECRET_KEY', 'sk_test_local_placeholder'], ['NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', 'pk_test_local_placeholder']]) {
    if (env[key] && env[key] !== value) throw new Error('Local verification must not use real payment credentials');
  }
}

export async function appLocalEnvironment(name) {
  if (!['storefront', 'admin'].includes(name)) throw new Error('Unknown application');
  const text = await fs.readFile(path.join(root, 'apps', name, '.env.local'), 'utf8');
  const values = {};
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^([A-Z][A-Z0-9_]*)=(.*)$/);
    if (match) values[match[1]] = match[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  assertLocalConfiguration(values);
  return values;
}
