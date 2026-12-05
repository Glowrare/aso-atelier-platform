export const COLLECTION_CATEGORIES = [
  'Men',
  'Women',
  'Kids',
  'Accessories',
  'Matching',
];
export const COLLECTION_CATEGORIES_REF = {
  MEN: 'Men',
  WOMEN: 'Women',
  KIDS: 'Kids',
  ACCESSORIES: 'Accessories',
  MATCHING: 'Matching',
};
export const COLLECTION_SUBCATEGORIES = ['African', 'Tops', 'Dresses'];
export const COLLECTION_SUBCATEGORIES_REF = {
  AFRICAN: 'African',
  TOPS: 'Tops',
  DRESSES: 'Dresses',
};
export const COLLECTION_SUBCATEGORIES_MAP = {
  African: { name: 'African Print' },
  Tops: { name: 'Aso Tops' },
  Dresses: { name: 'Aso Dresses' },
};
export const CATEGORY_TO_SUBCATEGORY_MAP = {
  Men: ['Tops', 'African'],
  Women: ['Tops', 'Dresses', 'African'],
  Kids: ['Tops', 'Dresses', 'African'],
  Accessories: [],
  Matching: ['Tops', 'Dresses', 'African'],
};
export const MATCHING_SET = {
  womenToKids: ['Women', 'Kids'],
  menToKids: ['Men', 'Kids'],
  womenToMen: ['Women', 'Men'],
};
export const PAIR_SIZE = { topBottom: ['Top', 'Bottom'] };
export const COMBO_TYPES = { ...MATCHING_SET, ...PAIR_SIZE };
export const SIZES = ['xs', 's', 'm', 'l', 'xl', 'xxl'];

// Supplier interchange column order only; no parsing or validation behavior.
export const SUPPLIER_CSV_COLUMNS = Object.freeze([
  'sku', 'name', 'category', 'subcategory', 'description', 'colour', 'price',
  ...SIZES,
]);
