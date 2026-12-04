import {
  validateProduct,
  validateProductUpdate,
  mergeProductUpdate,
  ProductValidationError,
} from '@aso-atelier/catalog/validation';
import {
  HttpInputError,
  readJsonBody,
} from '@aso-atelier/firebase-server/http';

// Rich descriptions and multi-colour grouped stock fit comfortably in 256 KiB.
export const MAX_PRODUCT_BYTES = 256 * 1024;

export function createProductHandlers({
  requireAdministrator,
  getAdminServices,
}) {
  async function mutate(request, update) {
    try {
      await requireAdministrator(request);
      const id = new URL(request.url).searchParams.get('docId');
      if (
        update &&
        (!id ||
          id.includes('/') ||
          id === '.' ||
          id === '..' ||
          Buffer.byteLength(id) > 1500)
      ) {
        throw new HttpInputError(400, 'Missing or invalid docId parameter');
      }
      const body = await readJsonBody(request, MAX_PRODUCT_BYTES);
      const input = update
        ? validateProductUpdate(body)
        : validateProduct(body);
      const { db } = getAdminServices();
      const ref = update
        ? db.collection('allProducts').doc(id)
        : db.collection('allProducts').doc();
      // A transaction validates PATCH against the current complete product, avoiding
      // cross-field validation races. Only this product is written.
      await db.runTransaction(async (transaction) => {
        let product = input;
        if (update) {
          const snapshot = await transaction.get(ref);
          if (!snapshot.exists)
            throw new HttpInputError(404, 'Product not found');
          product = mergeProductUpdate(snapshot.data(), input);
        }
        const colourRefs = product.colours.map((item) =>
          db.collection('colours').doc(item.colour)
        );
        const colours = await transaction.getAll(...colourRefs);
        if (colours.some((snapshot) => !snapshot.exists))
          throw new HttpInputError(400, 'Product refers to an unknown colour');
        if (update) transaction.update(ref, product);
        else transaction.create(ref, product);
      });
      return Response.json(
        update
          ? { success: true, message: 'Product updated successfully' }
          : { success: true, id: ref.id }
      );
    } catch (error) {
      if (error instanceof ProductValidationError) {
        return Response.json(
          { error: 'Invalid product', issues: error.issues },
          { status: 400 }
        );
      }
      const status =
        error instanceof HttpInputError
          ? error.status
          : {
              identity: 401,
              permission: 403,
              configuration: 503,
              unavailable: 503,
            }[error.code] || 503;
      const message =
        status === 503 ? 'Product service unavailable' : error.message;
      return Response.json({ error: message }, { status });
    }
  }
  return {
    POST: (request) => mutate(request, false),
    PATCH: (request) => mutate(request, true),
  };
}
