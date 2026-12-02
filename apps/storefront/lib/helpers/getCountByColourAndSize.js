/**
 * Retrieves the count of a specific size for a given colour from the `product` object.
 *
 * @param {string} colourValue - The unique identifier for the desired colour.
 * @param {string} sizeId - The size identifier (e.g., 'l', 'm', 's') to find.
 * @returns {number|string} - The count of the specified size if found,
 *                            or an error message if the colour or size is not found.
 */
export default function getCountByColourAndSize(product, colourValue, sizeId) {
  const colourObject = product.colours.find(
    (colour) => colour.colour === colourValue
  );

  if (!colourObject) return 0;

  const sizeObject = colourObject.sizes.find((size) => size.id === sizeId);

  return sizeObject ? sizeObject.count : 0;
}

/**
 * Retrieves the count of a specific size for a given group in a combo product.
 *
 * @param {Object} product - The combo product object containing size details.
 * @param {string} sizeId - The size identifier (e.g., 'l', 'm', 's') to find.
 * @param {string} group - The size group (e.g., 'Top', 'Bottom') for the combo product.
 * @returns {number} - The count of the specified size if found, or 0 if not found.
 */
export function getCountBySizeForCombo(product, sizeId, group) {
  const colourObject = product.colours[0]; // Directly access the single colour

  if (!colourObject || !colourObject.sizes || !colourObject.sizes[group]) {
    return 0;
  }

  const sizeObject = colourObject.sizes[group].find(
    (size) => size.id === sizeId
  );

  return sizeObject ? sizeObject.count : 0;
}

/**
 * Retrieves the respective counts for the selected sizes from the sizes object.
 *
 * @param {Object} selection - Object with groups as keys and selected sizes as values.
 *                             e.g., { Top: 's', Bottom: 'l' }
 * @param {Object} sizes - Object with groups as keys and sizes/counts as nested objects.
 *                         e.g., { Top: { xs: 0, s: 5, ... }, Bottom: { xs: 0, l: 15, ... } }
 * @returns {Object} - An object with groups as keys and their respective counts as values.
 *                     e.g., { Top: 5, Bottom: 15 }
 */
export function getCountsBySelection(selection, sizes) {
  const result = {};

  for (const group in selection) {
    const selectedSize = selection[group];
    if (sizes[group] && selectedSize in sizes[group]) {
      result[group] = sizes[group][selectedSize];
    } else {
      result[group] = 0; // Default to 0 if group or size is not found
    }
  }

  return result;
}
