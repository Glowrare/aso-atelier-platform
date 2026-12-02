import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { validateAdminConfiguration } from '../packages/firebase-server/core.js';

const safe = {
  FIREBASE_ADMIN_MODE: 'emulator', FIREBASE_ADMIN_PROJECT_ID: 'demo-aso-atelier-local',
  FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9199', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8180',
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'demo-aso-atelier-local', NEXT_PUBLIC_USE_FIREBASE_EMULATOR: 'true',
};

test('Admin configuration fails closed for absent, conflicting and remote settings', () => {
  assert.equal(validateAdminConfiguration(safe).mode, 'emulator');
  for (const key of ['FIREBASE_ADMIN_MODE','FIREBASE_ADMIN_PROJECT_ID','FIREBASE_AUTH_EMULATOR_HOST','FIRESTORE_EMULATOR_HOST','NEXT_PUBLIC_USE_FIREBASE_EMULATOR']) {
    const env = { ...safe }; delete env[key];
    assert.throws(() => validateAdminConfiguration(env), { code: 'configuration' });
  }
  for (const change of [
    { FIREBASE_AUTH_EMULATOR_HOST: 'http://127.0.0.1:9199' },
    { FIREBASE_AUTH_EMULATOR_HOST: 'example.invalid:9199' },
    { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' },
    { FIREBASE_ADMIN_PROJECT_ID: 'remote-project' },
    { NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'demo-other' },
    { GOOGLE_APPLICATION_CREDENTIALS: 'never-opened.json' },
    { METADATA_SERVER_DETECTION: 'ping-only' },
    { GCE_METADATA_HOST: 'example.invalid' },
    { FIREBASE_ADMIN_MODE: 'production' },
  ]) assert.throws(() => validateAdminConfiguration({ ...safe, ...change }), { code: 'configuration' });
});

test('production requires deliberate credentials and rejects emulator settings', () => {
  const env = { FIREBASE_ADMIN_MODE: 'production', FIREBASE_ADMIN_PROJECT_ID: 'future-project', NODE_ENV: 'production', NEXT_PUBLIC_USE_FIREBASE_EMULATOR: 'false', GOOGLE_APPLICATION_CREDENTIALS: 'not-opened.json' };
  assert.equal(validateAdminConfiguration(env).mode, 'production'); // Pure validation, no credentials read.
  assert.throws(() => validateAdminConfiguration({ ...env, GOOGLE_APPLICATION_CREDENTIALS: '' }));
  assert.throws(() => validateAdminConfiguration({ ...env, FIRESTORE_EMULATOR_HOST: safe.FIRESTORE_EMULATOR_HOST }));
});

test('missing configuration cannot initialize or attempt network/credential discovery', () => {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (/^(NEXT_PUBLIC_|FIREBASE_|FIRESTORE_|GOOGLE_|GCLOUD_|CLOUDSDK_)/.test(key)) delete env[key];
  const source = `import net from 'node:net'; import http from 'node:http'; import https from 'node:https';
    const blocked = () => { throw new Error('NETWORK_ATTEMPT'); };
    net.Socket.prototype.connect = blocked; http.request = blocked; https.request = blocked; globalThis.fetch = blocked;
    const {getAdminServices} = await import('./packages/firebase-server/core.js');
    try { getAdminServices(); process.exitCode=1; } catch(e) { if(e.code!=='configuration') process.exitCode=2; }`;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', source], { env, cwd: new URL('..', import.meta.url), encoding: 'utf8', timeout: 10000 });
  assert.equal(result.status, 0, result.stderr);
});
