import { SUPPLIER_CSV_COLUMNS } from '../../packages/catalog/constants.mjs';
import { csvRow } from '../helpers/csv.mjs';

export { csvDocument } from '../helpers/csv.mjs';
export const CSV_HEADER = SUPPLIER_CSV_COLUMNS.join(',');

const sample = Object.freeze({
  sku: ' aa-101 ', name: 'Tunic', category: 'Men', subcategory: 'Tops',
  description: 'Cotton, <sample> & linen', colour: 'indigo', price: '125.50',
  xs: 0, s: 1, m: 2, l: 3, xl: 4, xxl: 5,
});

// Flat synthetic input to CSV only; no product mapping or input validation.
export function supplierCsvRow(overrides = {}) {
  const record = { ...sample, ...overrides };
  return csvRow(SUPPLIER_CSV_COLUMNS.map((column) => record[column]));
}

export const CSV_SAMPLE_ROW = supplierCsvRow();
export const CSV_UNICODE_ROW = supplierCsvRow({
  sku: 'UNICODE-01', name: 'Àṣọ — café 🧵',
  description: 'Linen "stitched"\n<sample> & cotton', colour: 'cream',
});
export const CSV_SOLD_OUT_ROW = supplierCsvRow({
  sku: 'SOLD-OUT-01', name: 'Archive tunic', price: '180.00',
  xs: 0, s: 0, m: 0, l: 0, xl: 0, xxl: 0,
});
export const CSV_INVALID_ROWS = Object.freeze([
  supplierCsvRow({ price: '1e3' }),
  supplierCsvRow({ price: '0' }),
  supplierCsvRow({ s: '1.5' }),
  supplierCsvRow({ category: 'Accessories' }),
  supplierCsvRow({ sku: 'ß-101' }),
  supplierCsvRow({ name: '' }),
  supplierCsvRow({ xs: '-1' }),
  supplierCsvRow({ xl: '9007199254740992' }),
  supplierCsvRow({ description: '' }),
]);
export const CSV_RAW_INPUTS = Object.freeze({
  unterminatedQuote: '"unfinished',
  inconsistentWidths: 'name,quantity\nshirt,1,extra',
});
