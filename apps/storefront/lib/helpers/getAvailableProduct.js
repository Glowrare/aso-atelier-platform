/**
 * Process Firestore data to determine the color and price based on the given criteria.
 *
 * @param {Object} data - Firestore document data.
 * @returns {Object} - An object containing either the color and price or `isEmptyInventory: true`.
 */
export default function getAvailableProduct(data) {
  const { colours, defaultColour } = data;

  if (!Array.isArray(colours) || colours.length === 0) {
    return { isEmptyInventory: true };
  }

  // Step 1: Check the default color
  const defaultColorObj = colours.find((item) => item.colour === defaultColour);

  if (defaultColorObj) {
    const hasAvailableSize = defaultColorObj.sizes.some(
      (size) => size.count > 0
    );
    if (hasAvailableSize) {
      return { price: defaultColorObj.price, colour: defaultColorObj.colour };
    }
  }

  // Step 2: Check the next available color with a size count > 0
  const availableColorObj = colours.find((item) =>
    item.sizes.some((size) => size.count > 0)
  );

  if (availableColorObj) {
    return { price: availableColorObj.price, colour: availableColorObj.colour };
  }

  // Step 3: No inventory available
  return { isEmptyInventory: true };
}

/**
 * Processes combo products (`isCombo: true`) to determine availability and return the price.
 *
 * @param {Object} data - Firestore document data for a combo product.
 * @returns {Object} - An object containing the price or `{ isEmptyInventory: true }`.
 */
export function getComboProductAvailability(data) {
  const { colours } = data;

  if (!Array.isArray(colours) || colours.length === 0) {
    return { isEmptyInventory: true };
  }

  // Since there is always one colour in this structure
  const comboColour = colours[0];

  if (!comboColour || typeof comboColour.sizes !== 'object') {
    return { isEmptyInventory: true };
  }

  // Check availability for all parts of the combo (e.g., Top and Bottom)
  const allPartsAvailable = Object.values(comboColour.sizes).every(
    (group) => Array.isArray(group) && group.some((size) => size.count > 0)
  );

  if (allPartsAvailable) {
    return { price: comboColour.price };
  }

  return { isEmptyInventory: true };
}

/**
 * Processes `isOneSize: true` products to determine availability and return the price.
 *
 * @param {Object} data - Firestore document data for a one-size product.
 * @returns {Object} - An object containing the price and colour if available, or `{ isEmptyInventory: true }`.
 */
export function getOneSizeProductAvailability(data) {
  const { colours } = data;

  if (!Array.isArray(colours) || colours.length === 0) {
    return { isEmptyInventory: true };
  }

  // Check for the first available colour with count > 0
  const availableColour = colours.find(
    (colour) =>
      Array.isArray(colour.sizes) &&
      colour.sizes.length > 0 &&
      colour.sizes[0].count > 0
  );

  if (availableColour) {
    return { price: availableColour.price, colour: availableColour.colour };
  }

  return { isEmptyInventory: true };
}
