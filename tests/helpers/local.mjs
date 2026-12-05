import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { prepareLocalEnvironment } from '../../scripts/firebase-test-environment.mjs';

export const LOCAL_ADMIN_ORIGIN = 'http://127.0.0.1:3001';
export const LOCAL_STOREFRONT_ORIGIN = 'http://127.0.0.1:3000';

export const initializeLocalTests = () => prepareLocalEnvironment();

export function localFetch(url, options = {}) {
  const target = new URL(url);
  assert.equal(target.protocol, 'http:');
  assert.equal(target.hostname, '127.0.0.1');
  assert.ok(['3000', '3001', '8180', '9199', '9200'].includes(target.port));
  return fetch(url, { signal: AbortSignal.timeout(20000), ...options });
}

export async function signIn(email, password = 'Atelier#2026') {
  const response = await localFetch(
    'http://127.0.0.1:9199/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }
  );
  assert.equal(response.status, 200, 'Synthetic emulator sign-in must succeed');
  return (await response.json()).idToken; // Keep tokens in memory only.
}

export function jsonRequest(url, { method = 'POST', body, token } = {}) {
  return localFetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
}

export async function waitForLocalServices(
  ports = [3000, 3001],
  timeout = 30000
) {
  const deadline = Date.now() + timeout;
  for (const port of ports) {
    let ready = false;
    while (Date.now() < deadline) {
      try {
        const response = await localFetch(`http://127.0.0.1:${port}/`, {
          signal: AbortSignal.timeout(2000),
        });
        await response.body?.cancel();
        if (response.ok) {
          ready = true;
          break;
        }
      } catch {
        /* The owned local service may still be starting. */
      }
      await delay(200);
    }
    assert.ok(ready, `Local application on ${port} did not become ready`);
  }
}

// Refuse cleanup unless both the random ID and a persisted marker prove ownership.
export function temporaryProducts(db) {
  const prefix = `test-product-${randomUUID()}`;
  const refs = new Set();
  return {
    prefix,
    async create(suffix, product) {
      const ref = db.collection('allProducts').doc(`${prefix}-${suffix}`);
      await ref.create({ ...product, name: `${prefix} ${product.name}` });
      refs.add(ref);
      return ref;
    },
    async trackCreated(id) {
      const ref = db.collection('allProducts').doc(id);
      assert.ok(
        (await ref.get()).data()?.name.startsWith(prefix),
        'Only test-owned products may be tracked'
      );
      refs.add(ref);
      return ref;
    },
    async cleanup() {
      for (const ref of refs) {
        const snapshot = await ref.get();
        if (!snapshot.exists) continue;
        assert.ok(
          snapshot.data().name.startsWith(prefix),
          'Refusing to remove a product without its ownership marker'
        );
        await ref.delete();
      }
      refs.clear();
    },
  };
}
