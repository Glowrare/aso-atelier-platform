export const PRODUCT_PLACEHOLDER = '/images/product-placeholder.svg';

// A missing image never borrows another garment's photograph.
export function productImage(images) {
  const source = Array.isArray(images) ? images[0] : images;
  return isProductImage(source) ? source : PRODUCT_PLACEHOLDER;
}

export function isProductImage(source) {
  if (
    typeof source !== 'string' ||
    !source ||
    source.length > 2048 ||
    /[\\\s\u0000-\u001f]/.test(source)
  )
    return false;
  if (source.startsWith('/') && !source.startsWith('//')) {
    return (
      !source.includes('?') &&
      !source.includes('#') &&
      !/%|(^|\/)\.\.?($|\/)/.test(source)
    );
  }
  try {
    const url = new URL(source);
    return (
      ['http:', 'https:'].includes(url.protocol) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}
