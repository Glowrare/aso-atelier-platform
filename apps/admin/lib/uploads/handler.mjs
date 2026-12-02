import { randomUUID } from 'node:crypto';
import { UploadInputError, validateImage } from './validate-image.mjs';

const failure = (status, error) => Response.json({ error }, { status });

// Pass these in so upload flow can be tested without writing to storage
// Replaced next default post upload router
export function createUploadHandler({
  verifyIdentity,
  lookupAdministrator,
  FoundationError,
  uploadProductImage,
}) {
  return async function POST(request) {
    const match = /^Bearer ([^\s]+)$/i.exec(
      request.headers.get('authorization') || '',
    );

    if (!match) return failure(401, 'Authentication Required');

    try {
      const identity = await verifyIdentity(match[1]);
      const administrator = await lookupAdministrator(identity);

      if (administrator.isAdmin !== true)
        return failure(403, 'Admin access required');
    } catch (error) {
      if (error instanceof FoundationError) {
        if (error.code === 'identity')
          return failure(401, 'Invalid Authentication');
        if (['configuration', 'unavailable'].includes(error.code))
          return failure(503, 'Upload service unavailable');
      }

      return failure(500, 'Unable to process upload');
    }

    // Parsing happens here
    let form;
    try {
      form = await request.formData();
    } catch {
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
