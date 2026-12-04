import { randomUUID } from 'node:crypto';
import { UploadInputError, validateImage } from './validate-image.mjs';
import { requireAdministrator } from '../../../../packages/firebase-server/administrator.js';
import {
  readBodyBytes,
  HttpInputError,
} from '@aso-atelier/firebase-server/http';

const failure = (status, error) => Response.json({ error }, { status });

// Pass these in so upload flow can be tested without writing to storage
// Replaced next default post upload router
export function createUploadHandler({
  verifyIdentity,
  lookupAdministrator,
  uploadProductImage,
}) {
  return async function POST(request) {
    try {
      await requireAdministrator(request, {
        verifyIdentity,
        lookupAdministrator,
      });
    } catch (error) {
      if (error.code === 'identity')
        return failure(401, 'Authentication required');
      if (error.code === 'permission')
        return failure(403, 'Admin access required');
      if (['configuration', 'unavailable'].includes(error.code))
        return failure(503, 'Upload service unavailable');
      return failure(500, 'Unable to process upload');
    }

    // Parsing happens here
    let form;
    try {
      // Bound the multipart envelope before the platform's buffered form parser.
      const bytes = await readBodyBytes(request, 6 * 1024 * 1024);
      form = await new Response(bytes, {
        headers: { 'Content-Type': request.headers.get('content-type') || '' },
      }).formData();
    } catch (error) {
      if (error instanceof HttpInputError)
        return failure(error.status, error.message);
      return failure(400, 'Invalid multipart request');
    }

    let image;
    try {
      if (form.getAll('file').length > 1)
        throw new UploadInputError(400, 'Provide exactly one image');

      image = await validateImage(form.get('file'));
    } catch (error) {
      if (error instanceof UploadInputError)
        return failure(error.status, error.message);

      return failure(500, 'Unable to process upload');
    }

    try {
      const key = `products/${randomUUID()}.${image.extension}`;
      const url = await uploadProductImage(image.bytes, key, image.type);
      return Response.json({ url });
    } catch {
      return failure(503, 'Image store unavailable. Please retry');
    }
  };
}
