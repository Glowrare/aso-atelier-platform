import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareImport } from '../apps/admin/lib/products/import-csv.mjs';
import {
  CSV_HEADER as header,
  CSV_SAMPLE_ROW as valid,
  CSV_INVALID_ROWS,
  CSV_SOLD_OUT_ROW,
  supplierCsvRow,
  csvDocument,
} from './fixtures/catalog-csv.mjs';

const csv = (...rows) => csvDocument(header, rows);

test('maps quotes CSV, BOM and cannonical identitt to the catalog', () => {
  const { products, errors } = prepareImport('\uFEFF' + csv(valid));
  assert.deepEqual(errors, []);
  const { id, row, product } = products[0];
  assert.equal(id, 'import-aa-101');
  assert.equal(row, 2);
  assert.equal(product.sku, 'AA-101');
  assert.equal(product.colours[0].price, 125.5);
  assert.deepEqual(
    product.colours[0].sizes.map((s) => s.count),
    [0, 1, 2, 3, 4, 5],
  );
  assert.deepEqual(product.image, []);
  assert.equal(
    product.description,
    '<p>Cotton, &lt;sample&gt; &amp; linen</p>',
  );
});

test('reports invalid rows, including normalized duplicate SKUs', () => {
  for (const row of CSV_INVALID_ROWS.slice(0, 6)) {
    assert.equal(prepareImport(csv(row)).errors[0].row, 2);
    const duplicate = prepareImport(
      csv(valid, supplierCsvRow({ sku: 'AA-101' })),
    );
    assert.equal(duplicate.errors[0].field, 'sku');
    assert.equal(duplicate.errors[0].row, 3);
  }
});

test('rejects malformed files, accepts sold-out stock', () => {
  for (const text of [
    header,
    'sku,name\nAA,Tunic',
    csv('"unfinished'),
    csv(valid + ',extra'),
    csv(...Array(51).fill(valid)),
  ]) {
    assert.ok(prepareImport(text).errors.length);
  }
  const result = prepareImport(csv(CSV_SOLD_OUT_ROW));
  assert.deepEqual(result.errors, []);
});
