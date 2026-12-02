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
  MATCHING: 'Matching Sets',
};

export const COLLECTION_SUBCATEGORIES = ['African', 'Tops', 'Dresses'];

export const COLLECTION_SUBCATEGORIES_REF = {
  TOPS: 'Tops',
  AFRICAN: 'African Print',
  DRESSES: 'Dresses',
};

export const COLLECTION_CATEGORIES_MAP = {
  Men: {
    name: 'Aso Men',
    main: '/home/men.jpg',
  },
  Women: {
    name: 'Aso Women',
    main: '/home/women.jpg',
  },
  Kids: {
    name: 'Aso Kids',
    main: '/home/kids.jpg',
  },
  Accessories: {
    name: 'Accessories',
    main: '/home/accessories.jpg',
  },
  Matching: {
    name: 'Matching Sets',
    main: '/home/family.jpg',
  },
};

export const COLLECTION_SUBCATEGORIES_MAP = {
  African: {
    name: 'African Print',
  },
  Tops: {
    name: 'Aso Tops',
  },
  Dresses: {
    name: 'Aso Dresses',
  },
};

export const CATEGORY_TO_SUBCATEGORY_MAP = {
  Men: [
    COLLECTION_SUBCATEGORIES_REF.TOPS,
    COLLECTION_SUBCATEGORIES_REF.AFRICAN,
  ],
  Women: [
    COLLECTION_SUBCATEGORIES_REF.TOPS,
    COLLECTION_SUBCATEGORIES_REF.DRESSES,
    COLLECTION_SUBCATEGORIES_REF.AFRICAN,
  ],
  Kids: [
    COLLECTION_SUBCATEGORIES_REF.TOPS,
    COLLECTION_SUBCATEGORIES_REF.DRESSES,
    COLLECTION_SUBCATEGORIES_REF.AFRICAN,
  ],
  ACCESSORIES: [],
  MATCHING: [],
};

export const MATCHING_SET = {
  womenToKids: [
    COLLECTION_CATEGORIES_REF.WOMEN,
    COLLECTION_CATEGORIES_REF.KIDS,
  ],
  menToKids: [COLLECTION_CATEGORIES_REF.MEN, COLLECTION_CATEGORIES_REF.KIDS],
  womenToMen: [COLLECTION_CATEGORIES_REF.WOMEN, COLLECTION_CATEGORIES_REF.MEN],
};

const MISC_SET = { TOP: 'Top', BOTTOM: 'Bottom' };
export const PAIR_SIZE = { topBottom: [MISC_SET.TOP, MISC_SET.BOTTOM] };

export const COMBO_TYPES = {
  womenToKids: [
    COLLECTION_CATEGORIES_REF.WOMEN,
    COLLECTION_CATEGORIES_REF.KIDS,
  ],
  menToKids: [COLLECTION_CATEGORIES_REF.MEN, COLLECTION_CATEGORIES_REF.KIDS],
  womenToMen: [COLLECTION_CATEGORIES_REF.WOMEN, COLLECTION_CATEGORIES_REF.MEN],
  topBottom: [MISC_SET.TOP, MISC_SET.BOTTOM],
};
