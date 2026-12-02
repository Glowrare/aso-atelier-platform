/**
 * Extracts the part of a string before a specified delimiter.
 * @param {string} str - The input string.
 * @param {string} delimiter - The delimiter to split the string by (default is "_").
 * @returns {string} - The part of the string before the delimiter.
 */
export function getStringBeforeDelimiter(str, delimiter = '_') {
  if (typeof str !== 'string' || typeof delimiter !== 'string') {
    throw new Error('Both str and delimiter must be strings.');
  }

  return str.split(delimiter)[0];
}
