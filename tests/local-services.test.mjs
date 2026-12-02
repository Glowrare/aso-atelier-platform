import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { assertPortsFree, assertLocalConfiguration, projectId } from '../scripts/local-services.mjs';

const safe = { NEXT_PUBLIC_FIREBASE_PROJECT_ID: projectId, NEXT_PUBLIC_USE_FIREBASE_EMULATOR: 'true', R2_ENDPOINT: 'http://127.0.0.1:9200', R2_BUCKET: 'aso-atelier-local' };
test('local verification rejects remote Firebase, storage and payment configuration', () => {
  assert.doesNotThrow(() => assertLocalConfiguration(safe));
  assert.throws(() => assertLocalConfiguration({ ...safe, NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'real-project' }), /demo project/);
  assert.throws(() => assertLocalConfiguration({ ...safe, NEXT_PUBLIC_USE_FIREBASE_EMULATOR: 'false' }), /emulator mode/);
  assert.throws(() => assertLocalConfiguration({ ...safe, R2_ENDPOINT: 'https://example.invalid' }), /local object storage/);
  assert.throws(() => assertLocalConfiguration({ ...safe, STRIPE_SECRET_KEY: 'unexpected-test-value' }), /payment credentials/);
});
test('occupied local ports fail closed without attaching to the existing service', async () => {
  const server = net.createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try { await assert.rejects(assertPortsFree([server.address().port]), /occupied/); }
  finally { await new Promise(resolve => server.close(resolve)); }
});
