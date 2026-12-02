/**
 * Returns an object for all sizes and their counts based on the preference order.
 *
 * @param {Array|Object} sizes - Sizes array (for normal) or sizes object (for combo).
 * @param {boolean} isCombo - Indicates whether the structure is combo or normal.
 * @returns {Object} - An object with size IDs as keys and their counts as values.
 */
export function getAllSizesAndCounts(sizes, isCombo = false) {
  const preferenceOrder = ['xs', 's', 'm', 'l', 'xl', 'xxl'];

  if (!sizes) return {};

  if (!isCombo) {
    // Normal structure: sizes is an array
    return preferenceOrder.reduce((result, sizeId) => {
      const sizeObject = sizes.find((size) => size.id === sizeId);
      result[sizeId] = sizeObject ? sizeObject.count : 0;
      return result;
    }, {});
  } else {
    // Combo structure: sizes is an object with groups
    const result = {};
    for (const group in sizes) {
      if (Array.isArray(sizes[group])) {
        result[group] = preferenceOrder.reduce((groupResult, sizeId) => {
          const sizeObject = sizes[group].find((size) => size.id === sizeId);
          groupResult[sizeId] = sizeObject ? sizeObject.count : 0;
          return groupResult;
        }, {});
      }
    }
    return result;
  }
}
