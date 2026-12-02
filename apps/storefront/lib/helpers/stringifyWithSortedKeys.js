/**
 * Stringifies an object with its keys sorted alphabetically.
 *
 * @param {Object} obj - The object to stringify.
 * @returns {string} The JSON string representation of the object with sorted keys.
 */

export default function stringifyWithSortedKeys(obj) {
  return JSON.stringify(
    Object.keys(obj)
      .sort() // Sort the keys alphabetically
      .reduce((acc, key) => {
        acc[key] = obj[key];
        return acc;
      }, {})
  );
}
