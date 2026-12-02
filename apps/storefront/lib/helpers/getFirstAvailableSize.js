/**
 * Returns the first size with a non-zero count from the sizes array based on preference order.
 *
 * @param {Array} sizes - Array of size objects with `id` and `count`.
 * @returns {Object|null} - The first size object with non-zero count or `null` if none found.
 */
export function getFirstAvailableSizeNormal(sizes) {
  if (!Array.isArray(sizes)) return null;

  const preferenceOrder = ['xs', 's', 'm', 'l', 'xl', 'xxl', 'os'];

  for (const sizeId of preferenceOrder) {
    const sizeObject = sizes.find(
      (size) => size.id === sizeId && size.count > 0
    );
    if (sizeObject) {
      return sizeObject;
    }
  }

  return null; // No size found with non-zero count
}

/**
 * Returns the first available size with a non-zero count for each group in a combo product.
 *
 * @param {Object} sizes - Object with groups (e.g., `Top`, `Bottom`) containing arrays of size objects.
 * @returns {Object} - An object with the first available size for each group or `null` if none found.
 */
export function getFirstAvailableSizeCombo(sizes) {
  const preferenceOrder = ['xs', 's', 'm', 'l', 'xl', 'xxl'];
  const result = {};

  for (const group in sizes) {
    if (Array.isArray(sizes[group])) {
      for (const sizeId of preferenceOrder) {
        const sizeObject = sizes[group].find(
          (size) => size.id === sizeId && size.count > 0
        );
        if (sizeObject) {
          result[group] = sizeObject;
          break;
        }
      }
      if (!result[group]) {
        result[group] = null; // No size found for this group
      }
    }
  }

  return result;
}
