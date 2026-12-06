import { prepareImport } from '@/lib/products/import-csv.mjs';
import {
  getAdminServices,
  HttpInputError,
  readBodyBytes,
  requireAdministrator,
} from '@aso-atelier/firebase-server';

export const runtime = 'nodejs';

export async function POST(request) {
  try {
    await requireAdministrator(request);
    const type = request.headers
      .get('content-type')
      ?.split(';')[0]
      .trim()
      .toLowerCase();
    if (type !== 'text/csv') throw new HttpInputError(415, 'Expected text/csv');
    const bytes = await readBodyBytes(request, 128 * 1024);
    let text;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      throw new HttpInputError(400, 'Invalid UTF-8');
    }

    const { products, errors } = prepareImport(text);
    if (errors.length) return Response.json({ errors }, { status: 400 });

    const { db } = getAdminServices();
    const colours = [
      ...new Set(products.map(({ product }) => product.defaultColour)),
    ];
    const snapshots = await db.getAll(
      ...colours.map((id) => db.collection('colours').doc(id)),
    );
    const missing = new Set(
      snapshots.filter((doc) => !doc.exists).map((doc) => doc.id),
    );

    for (const { row, product } of products) {
      if (missing.has(product.defaultColour)) {
        errors.push({ row, field: 'colour', message: 'Unknown colour' });
      }
    }
    if (errors.length) return Response.json({ errors }, { status: 400 });

    const batch = db.batch();
    for (const { id, product } of products) {
      batch.create(db.collection('allProducts').doc(id), product);
    }
    await batch.commit();
    return Response.json(
      { imported: products.length, ids: products.map((p) => p.id) },
      { status: 201 },
    );
  } catch (error) {
    const status =
      error instanceof HttpInputError
        ? error.status
        : { identity: 401, permission: 403, 6: 409 }[error.code] || 503;
    const message =
      status === 409
        ? 'Product identifier already exists; batch rejected'
        : status === 503
          ? 'Import service unavailable; verify outcome before retrying'
          : error instanceof HttpInputError
            ? error.message
            : 'Administrator authorization required';
    return Response.json({ error: message }, { status });
  }
}
