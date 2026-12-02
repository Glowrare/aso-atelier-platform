/**
 * Generates a unique order ID.
 *
 * The order ID is composed of a prefix "ORD-", a timestamp in base 36, and a random string in base 36.
 *
 * @returns {string} A unique order ID in the format "ORD-<timestamp>-<randomString>".
 */
export default function generateOrderId() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomString = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${timestamp}-${randomString}`;
}
