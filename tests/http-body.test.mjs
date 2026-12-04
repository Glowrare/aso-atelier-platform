import test from 'node:test';
import assert from 'node:assert/strict';
import {
  readBodyBytes,
  readJsonBody,
  HttpInputError,
} from '../packages/firebase-server/http.js';

const request = (body, headers = {}) =>
  new Request('http://127.0.0.1/test', {
    method: 'POST',
    body,
    headers: { 'Content-Type': 'application/json', ...headers },
    ...(body instanceof ReadableStream ? { duplex: 'half' } : {}),
  });
const status = (expected) => (error) =>
  error instanceof HttpInputError && error.status === expected;

test('byte reading rejects missing or invalid limits before consuming a body', async () => {
  for (const limit of [undefined, NaN, Infinity, 0, -1, 1.5]) {
    const body = request('12345678');
    await assert.rejects(readBodyBytes(body, limit), RangeError);
    assert.equal(body.bodyUsed, false);
  }
});

test('locked bodies produce a controlled invalid-input error', async () => {
  const body = request('{}');
  const reader = body.body.getReader();
  try {
    await assert.rejects(readBodyBytes(body, 32), status(400));
  } finally {
    reader.releaseLock();
  }
});

test('JSON reading enforces actual bytes without Content-Length and across UTF-8 boundaries', async () => {
  assert.deepEqual(await readJsonBody(request('{"a":1}'), 7), { a: 1 });
  const bytes = new TextEncoder().encode('"é"');
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.subarray(0, 2));
      controller.enqueue(bytes.subarray(2));
      controller.close();
    },
  });
  assert.equal(await readJsonBody(request(stream), 4), 'é');
  await assert.rejects(readJsonBody(request('"é"'), 3), status(413));
  await assert.rejects(
    readJsonBody(request('12345678', { 'Content-Length': '1' }), 7),
    status(413)
  );
});

test('oversized streaming bodies are cancelled and malformed encodings are controlled', async () => {
  let cancelled = false;
  const stream = new ReadableStream({
    pull(controller) {
      controller.enqueue(new Uint8Array(8));
    },
    cancel() {
      cancelled = true;
    },
  });
  await assert.rejects(readBodyBytes(request(stream), 7), status(413));
  assert.equal(cancelled, true);
  await assert.rejects(
    readJsonBody(request(new Uint8Array([0xff]))),
    status(400)
  );
  await assert.rejects(readJsonBody(request('{')), status(400));
  await assert.rejects(readJsonBody(request(null)), status(400));
  await assert.rejects(
    readJsonBody(request('{}', { 'Content-Type': 'text/plain' })),
    status(415)
  );
  await assert.rejects(
    readJsonBody(request('{}', { 'Content-Length': '100' }), 7),
    status(413)
  );
});

test('body stream failures are converted to invalid-input errors', async () => {
  const stream = new ReadableStream({
    start(controller) {
      controller.error(new Error('private detail'));
    },
  });
  await assert.rejects(
    readJsonBody(request(stream)),
    (error) => status(400)(error) && !error.message.includes('private')
  );
});
