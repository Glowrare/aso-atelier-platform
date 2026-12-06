import { SIZES, SUPPLIER_CSV_COLUMNS } from '@aso-atelier/catalog/constants';
import { escapeHtmlText } from '@aso-atelier/catalog/rich-text';
import {
  ProductValidationError,
  validateProduct,
} from '@aso-atelier/catalog/validation';
import { parse } from 'csv-parse/sync';

export function prepareImport(text) {
  const products = [];
  const errors = [];
  let records;

  try {
    records = parse(text, {
      bom: true,
      skip_empty_lines: true,
      max_record_size: 128 * 1024,
    });
  } catch (error) {
    if (!String(error.code).startsWith('CSV_')) throw error;
    return {
      products,
      errors: [{ row: null, field: 'csv', message: 'Malformed CSV' }],
    };
  }

  const [header, ...rows] = records;
  if (
    JSON.stringify(header) !== JSON.stringify(SUPPLIER_CSV_COLUMNS) ||
    rows.length < 1 ||
    rows.length > 50
  ) {
    return {
      products,
      errors: [
        {
          row: null,
          field: 'csv',
          message: 'Expected exact headers and 1-50 products',
        },
      ],
    };
  }

  const seen = new Set();
  for (const [index, values] of rows.entries()) {
    const row = index + 2;
    const [
      rawSku,
      name,
      category,
      subcategory,
      description,
      colour,
      price,
      ...stock
    ] = values.map((value) => value.trim());
    const sku = rawSku.toUpperCase();
    const fail = (field, message) => errors.push({ row, field, message });

    if (!/^[A-Za-z0-9][A-Za-z0-9-]{0,39}$/.test(rawSku)) {
      fail('sku', 'Invalid SKU');
    } else if (seen.has(sku)) {
      fail('sku', 'Duplicate SKU');
    } else if (!['Men', 'Women', 'Kids'].includes(category)) {
      fail('category', 'Expected a standard garment category');
    } else if (!/^\d+(\.\d{1,2})?$/.test(price)) {
      fail('price', 'Expected a decimal price');
    } else if (stock.some((value) => !/^\d+$/.test(value))) {
      fail('stock', 'Expected integer stock quantities');
    } else {
      try {
        const product = validateProduct({
          name,
          category,
          subcategory: [subcategory],
          description: `<p>${escapeHtmlText(description)}</p>`,
          image: [],
          featured: false,
          defaultColour: colour,
          colours: [
            {
              colour,
              price: Number(price),
              sizes: SIZES.map((id, i) => ({ id, count: Number(stock[i]) })),
            },
          ],
        });

        products.push({
          row,
          id: `import-${sku.toLowerCase()}`,
          product: { ...product, sku },
        });
      } catch (error) {
        if (!(error instanceof ProductValidationError)) throw error;
        const issue = error.issues[0];
        fail(issue.path, issue.message);
      }
    }
    seen.add(sku);
  }
  return { products, errors };
}
