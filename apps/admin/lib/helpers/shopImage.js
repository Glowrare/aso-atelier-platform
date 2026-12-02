const shopOrigin = (
  process.env.NEXT_PUBLIC_SHOP_URL || 'http://localhost:3000'
).replace(/\/$/, '');

/**
 * Shop catalog photos are stored as paths like `/home/products/cream-tunic.jpg`.
 * Those files live in the shop app. MinIO uploads are already absolute URLs.
 * @param {string} src
 * @returns {string}
 */
export default function shopImage(src) {
  if (!src || typeof src !== 'string') return src;
  if (/^(https?:|blob:|data:)/i.test(src)) return src;
  if (src.startsWith('/')) return `${shopOrigin}${src}`;
  return src;
}
