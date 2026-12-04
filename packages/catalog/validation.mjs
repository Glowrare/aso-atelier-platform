import * as v from 'valibot';
import {
  CATEGORY_TO_SUBCATEGORY_MAP,
  COLLECTION_CATEGORIES,
  COLLECTION_SUBCATEGORIES,
  COMBO_TYPES,
  SIZES,
} from './constants.mjs';
import { isProductImage } from './images.mjs';
import {
  hasDescriptionText,
  sanitizeProductDescription,
} from './rich-text.mjs';

const text = (limit) =>
  v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(limit));
const stock = v.strictObject({
  id: v.picklist([...SIZES, 'os']),
  count: v.pipe(v.number(), v.safeInteger(), v.minValue(0)),
});
const stockList = v.pipe(
  v.array(stock),
  v.minLength(1),
  v.maxLength(6),
  v.check(
    (items) => new Set(items.map((item) => item.id)).size === items.length,
    'Size IDs must be unique'
  )
);
const groupedStock = v.strictObject(
  Object.fromEntries(
    ['Women', 'Men', 'Kids', 'Top', 'Bottom'].map((group) => [
      group,
      v.optional(stockList),
    ])
  )
);
const colour = v.strictObject({
  id: v.optional(text(128)), // Existing editors use a local group key.
  colour: v.pipe(
    text(128),
    v.check(
      (id) => !id.includes('/') && id !== '.' && id !== '..',
      'Invalid colour ID'
    )
  ),
  price: v.pipe(v.number(), v.finite(), v.minValue(0.01), v.maxValue(1000000)),
  sizes: v.union([stockList, groupedStock]),
});
const fields = {
  name: text(200),
  category: v.picklist(COLLECTION_CATEGORIES),
  subcategory: v.pipe(
    v.array(v.picklist(COLLECTION_SUBCATEGORIES)),
    v.maxLength(3),
    v.check(
      (items) => new Set(items).size === items.length,
      'Subcategories must be unique'
    )
  ),
  image: v.pipe(
    v.array(
      v.pipe(
        v.string(),
        v.check(isProductImage, 'Use a local path or an HTTP(S) image URL')
      )
    ),
    v.maxLength(10)
  ),
  description: v.pipe(
    v.string(),
    v.maxLength(64000),
    v.check(hasDescriptionText, 'Description must contain text'),
    v.transform(sanitizeProductDescription)
  ),
  featured: v.boolean(),
  defaultColour: text(128),
  isCombo: v.optional(v.boolean(), false),
  isOneSize: v.optional(v.boolean(), false),
  comboType: v.optional(v.picklist(['', ...Object.keys(COMBO_TYPES)]), ''),
  colours: v.pipe(v.array(colour), v.minLength(1), v.maxLength(32)),
};
const completeShape = v.strictObject(fields);
const updateShape = v.pipe(
  v.partial(completeShape),
  v.check(
    (body) => Object.keys(body).length > 0,
    'Provide at least one product field'
  )
);

function compatible(product) {
  const {
    category,
    subcategory,
    colours,
    defaultColour,
    isCombo,
    isOneSize,
    comboType,
  } = product;
  if (
    subcategory.some(
      (id) => !CATEGORY_TO_SUBCATEGORY_MAP[category].includes(id)
    )
  )
    return false;
  if (
    !['Accessories', 'Matching'].includes(category) &&
    subcategory.length === 0
  )
    return false;
  if (isOneSize && (category !== 'Accessories' || isCombo)) return false;
  if (category === 'Matching' && (!isCombo || comboType === 'topBottom'))
    return false;
  if (isCombo && (!COMBO_TYPES[comboType] || category === 'Accessories'))
    return false;
  if (isCombo && category !== 'Matching' && comboType !== 'topBottom')
    return false;
  if (!isCombo && comboType) return false;
  if (new Set(colours.map((item) => item.colour)).size !== colours.length)
    return false;
  if (!colours.some((item) => item.colour === defaultColour)) return false;
  const validSizes = (sizes) =>
    Array.isArray(sizes) &&
    sizes.every((item) =>
      (isOneSize ? ['os', 'xs'] : SIZES).includes(item.id)
    ) &&
    (!isOneSize || sizes.length === 1);
  return colours.every((item) => {
    if (!isCombo) return validSizes(item.sizes);
    const groups = COMBO_TYPES[comboType];
    return (
      !Array.isArray(item.sizes) &&
      Object.keys(item.sizes).length === groups.length &&
      groups.every((group) => validSizes(item.sizes[group]))
    );
  });
}

const productSchema = v.pipe(
  completeShape,
  v.check(
    compatible,
    'Category, subcategory, colour or inventory structure is incompatible'
  )
);

export class ProductValidationError extends Error {
  constructor(issues) {
    super('Invalid product');
    this.issues = issues;
  }
}

function parse(schema, value) {
  const result = v.safeParse(schema, value);
  if (!result.success)
    throw new ProductValidationError(
      result.issues.map((issue) => ({
        path: issue.path?.map((part) => part.key).join('.') || 'product',
        message: issue.message,
      }))
    );
  return result.output;
}

export function validateProduct(value) {
  return parse(productSchema, value);
}
export function validateProductUpdate(value) {
  return parse(updateShape, value);
}

// Validate a complete merged state, while legacy metadata remains in Firestore.
// PATCH arrays replace entire arrays; they are never merged by index.
export function mergeProductUpdate(existing, changes) {
  const current = Object.fromEntries(
    Object.keys(fields)
      .filter((key) => key in existing)
      .map((key) => [key, existing[key]])
  );
  return validateProduct({ ...current, ...validateProductUpdate(changes) });
}
