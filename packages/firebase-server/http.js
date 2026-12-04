export class HttpInputError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Count actual bytes even for chunked requests or misleading Content-Length.
export async function readBodyBytes(request, limit) {
  if (!Number.isSafeInteger(limit) || limit <= 0) {
    throw new RangeError('Body limit must be a positive safe integer');
  }
  const declared = request.headers.get('content-length');
  if (declared && /^\d+$/.test(declared) && Number(declared) > limit) {
    await request.body?.cancel().catch(() => {});
    throw new HttpInputError(413, 'Request body is too large');
  }
  if (!request.body) throw new HttpInputError(400, 'Request body is required');
  let reader;
  try {
    reader = request.body.getReader();
  } catch {
    throw new HttpInputError(400, 'Unable to read request body');
  }
  const chunks = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) {
        await reader.cancel().catch(() => {});
        throw new HttpInputError(413, 'Request body is too large');
      }
      chunks.push(value);
    }
    return Buffer.concat(chunks, length);
  } catch (error) {
    if (error instanceof HttpInputError) throw error;
    throw new HttpInputError(400, 'Unable to read request body');
  } finally {
    reader.releaseLock();
  }
}

export async function readJsonBody(request, limit = 32 * 1024) {
  if (
    !/^application\/json(?:\s*;|$)/i.test(
      request.headers.get('content-type') || ''
    )
  ) {
    throw new HttpInputError(415, 'Expected application/json');
  }
  const bytes = await readBodyBytes(request, limit);
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw new HttpInputError(400, 'Invalid JSON request body');
  }
}
