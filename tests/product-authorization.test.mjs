import test from 'node:test';
import assert from 'node:assert/strict';
import { requireAdministrator } from '../packages/firebase-server/administrator.js';
import { FoundationError } from '../packages/firebase-server/core.js';
import { createProductHandlers } from '../apps/admin/lib/products/handler.mjs';

test('product authorization rejects anonymous, malformed and customer identities before reading input', async () => {
  for (const [authorization, admin, expected] of [
    [null, true, 401],
    ['Basic synthetic', true, 401],
    ['Bearer synthetic', false, 403],
  ]) {
    let reads = 0;
    const handlers = createProductHandlers({
      requireAdministrator: (request) =>
        requireAdministrator(request, {
          verifyIdentity: async () => ({ uid: 'synthetic' }),
          lookupAdministrator: async () => ({ isAdmin: admin }),
        }),
      getAdminServices: () => {
        throw new Error('Must not initialize writes');
      },
    });
    for (const method of ['POST', 'PATCH']) {
      const req = new Request('http://127.0.0.1/api/products', {
        method,
        headers: authorization ? { authorization } : {},
      });
      Object.defineProperty(req, 'body', {
        get() {
          reads++;
          throw new Error('Must not parse');
        },
      });
      const response = await handlers[method](req);
      assert.equal(response.status, expected);
      assert.equal(reads, 0);
    }
  }
});

test('product service failures deny access without leaking internal details', async () => {
  for (const code of ['identity', 'configuration', 'unavailable']) {
    const handlers = createProductHandlers({
      requireAdministrator: async () => {
        throw new FoundationError(code, 'Private detail');
      },
    });
    const response = await handlers.POST(
      new Request('http://127.0.0.1/api/products', { method: 'POST' })
    );
    assert.equal(response.status, code === 'identity' ? 401 : 503);
    if (code !== 'identity')
      assert.doesNotMatch(
        JSON.stringify(await response.json()),
        /Private detail/
      );
  }
});
