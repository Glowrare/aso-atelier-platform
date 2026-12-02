/**
 * Retrieves the price for a given colour from the `product` object.
 *
 * @param {Object} product - The product object containing colour and price details.
 * @param {string} colourValue - The unique identifier for the desired colour.
 * @returns {number|boolean} - The price of the specified colour if found,
 *                             or `false` if the colour is not found.
 */
export default function getPriceByColour(product, colourValue) {
  const colourObject = product.colours.find(
    (colour) => colour.colour === colourValue
  );

  return colourObject ? colourObject.price : false;
}
