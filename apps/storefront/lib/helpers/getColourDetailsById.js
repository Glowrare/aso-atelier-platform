/**
 * Retrieves the details of a colour by its ID.
 *
 * @param {Array} colours - An array of colour objects.
 * @param {string} colourId - The ID of the colour to find.
 * @returns {Object|undefined} The colour object if found, otherwise undefined.
 */

export function getColourDetailsById(colours, colourId) {
  return colours.find((colour) => colour.id === colourId);
}
