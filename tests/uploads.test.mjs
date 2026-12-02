import fs from 'node:fs/promises';
import { createUploadHandler } from '../apps/admin/lib/uploads/handler.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';

class FoundationError extends Error {
  constructor(code) {
    super('Internal service details');
    this.code = code;
  }
}

const read = (name) =>
  fs.readFile(new URL(`./fixtures/images/${name}`, import.meta.url));

// test real request handler but stub identity and storage calls
function setup({ admin = true, authError, storageError } = {}) {
  const writes = [];
  let parsed = 0;

  const identity = Object.freeze({ uid: 'synthetic' });
  const handler = createUploadHandler({
    FoundationError,
    verifyIdentity: async () => {
      if (authError) throw authError;
      return identity;
    },
    lookupAdministrator: async (value) => {
      assert.equal(value, identity);
      return { isAdmin: admin };
    },
    uploadProductImage: async (...args) => {
      writes.push(args);
      if (storageError) throw new Error('Private SDK detail');
      return `http://127.0.0.1:9200/aso-atelier-local.${args[1]}`;
    },
  });

  return {
    writes,
    get parsed() {
      return parsed;
    },
    async request(file, authenticated = true) {
      const form = new FormData();
      form.append('file', file);
      const request = new Request('http://127.0.0.1/api/uploads', {
        method: 'POST',
        body: form,
        headers: authenticated ? { Authorization: 'Bearer synthetic' } : {},
      });
      const parse = request.formData.bind(request);
      request.formData = () => {
        parsed++;
        return parse();
      };
      return handler(request);
    },
  };
}

for (const [name, type] of [
  ['valid-product.png', 'image/png'],
  ['valid-product.jpg', 'image/jpeg'],
]) {
  test(`admin uploads ${type} through API handler`, async () => {
    const bytes = await read(name);
    const state = setup();
    const response = await state.request(new File([bytes], name, { type }));

    assert.equal(response.status, 200);
    assert.equal(state.writes.length, 1);
    assert.deepEqual(state.writes[0][0], bytes);
    assert.equal(state.writes[0][2], type);
    assert.match(
      (await response.json()).url,
      /products\/[0-9a-f-]{36}\.(png|jpg)$/,
    );
  });
}

for (const [name, status] of [
  ['oversized-valid-image.png', 413],
  ['disguised-text.png', 415],
  ['truncated-image.png', 400],
]) {
  test(`${name}: rejected by API with zero writes`, async () => {
    const state = setup();
    const response = await state.request(
      new File([await read(name)], name, { type: 'image/png' }),
    );
    assert.equal(response.status, status);
    assert.equal(state.writes.length, 0);
  });
}
