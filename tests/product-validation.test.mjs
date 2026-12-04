import test from 'node:test';
import assert from 'node:assert/strict';
import { products } from '../apps/storefront/scripts/fixtures/catalog.mjs';
import {
  validateProduct,
  validateProductUpdate,
  mergeProductUpdate,
  ProductValidationError,
} from '../packages/catalog/validation.mjs';
import { sanitizeProductDescription } from '../packages/catalog/rich-text.mjs';
import {
  isProductImage,
  productImage,
  PRODUCT_PLACEHOLDER,
} from '../packages/catalog/images.mjs';
import { CATEGORY_TO_SUBCATEGORY_MAP } from '../packages/catalog/constants.mjs';

const fixture = () => {
  const { id, ...product } = structuredClone(
    products.find((product) => product.id === 'seed-cream-tunic')
  );
  return product;
};

test('runtime schemas accept every existing synthetic product configuration', () => {
  for (const { id, ...product } of products)
    assert.doesNotThrow(() => validateProduct(product), id);
  assert.deepEqual(CATEGORY_TO_SUBCATEGORY_MAP.Accessories, []);
  assert.ok(CATEGORY_TO_SUBCATEGORY_MAP.Matching.includes('African'));
  assert.ok(CATEGORY_TO_SUBCATEGORY_MAP.Men.includes('African'));
  assert.ok(!CATEGORY_TO_SUBCATEGORY_MAP.Men.includes('African Print'));
});

const invalid = {
  'empty name': (product) => {
    product.name = ' ';
  },
  'empty description after sanitizing': (product) => {
    product.description = '<script>evil()</script><p><br></p>';
  },
  'display label stored as an ID': (product) => {
    product.subcategory = ['African Print'];
  },
  'incompatible subcategory': (product) => {
    product.subcategory = ['Dresses'];
  },
  'negative stock': (product) => {
    product.colours[0].sizes[0].count = -1;
  },
  'fractional stock': (product) => {
    product.colours[0].sizes[0].count = 0.5;
  },
  'unsafe integer stock': (product) => {
    product.colours[0].sizes[0].count = Number.MAX_SAFE_INTEGER + 1;
  },
  'infinite price': (product) => {
    product.colours[0].price = Infinity;
  },
  'zero price': (product) => {
    product.colours[0].price = 0;
  },
  'duplicate colour': (product) => {
    product.colours[1].colour = product.colours[0].colour;
  },
  'missing default colour': (product) => {
    product.defaultColour = 'missing';
  },
  'duplicate size': (product) => {
    product.colours[0].sizes[1].id = 'xs';
  },
  'one-size garment': (product) => {
    product.isOneSize = true;
  },
  'matching without groups': (product) => {
    product.category = 'Matching';
  },
  'script image URL': (product) => {
    product.image = ['javascript:alert(1)'];
  },
  'document fields are not writable': (product) => {
    product.id = 'other';
  },
};
for (const [name, mutate] of Object.entries(invalid)) {
  test(`product validation rejects ${name}`, () => {
    const product = fixture();
    mutate(product);
    assert.throws(() => validateProduct(product), ProductValidationError);
  });
}

test('partial updates validate supplied fields and then the merged complete state', () => {
  assert.deepEqual(validateProductUpdate({ name: 'Updated' }), {
    name: 'Updated',
  });
  assert.throws(() => validateProductUpdate({}), ProductValidationError);
  assert.throws(
    () => validateProductUpdate({ 'colours.0.price': 10 }),
    ProductValidationError
  );
  const original = {
    ...fixture(),
    legacyMetadata: 'retained by update writes',
  };
  assert.equal(
    mergeProductUpdate(original, { name: 'Updated' }).colours.length,
    2
  );
  assert.throws(
    () => mergeProductUpdate(original, { defaultColour: 'unknown' }),
    ProductValidationError
  );
  assert.throws(
    () => mergeProductUpdate(original, { category: 'Accessories' }),
    ProductValidationError
  );
  assert.throws(
    () => validateProduct({ name: 'Incomplete' }),
    ProductValidationError
  );
});

test('sold-out, sparse legacy sizes and legacy one-size xs stock remain valid', () => {
  const product = fixture();
  product.colours = [product.colours[0]];
  assert.doesNotThrow(() => validateProduct(product));
  product.colours[0].sizes = [{ id: 'm', count: 0 }];
  assert.doesNotThrow(() => validateProduct(product));
  product.category = 'Accessories';
  product.subcategory = [];
  product.isOneSize = true;
  product.colours[0].sizes = [{ id: 'xs', count: 4 }];
  assert.doesNotThrow(() => validateProduct(product));
});

test('matching groups are checked by their configured names, including zero stock', () => {
  const { id, ...product } = structuredClone(
    products.find((product) => product.id === 'seed-mother-daughter')
  );
  assert.doesNotThrow(() => validateProduct(product));
  delete product.colours[0].sizes.Kids;
  assert.throws(() => validateProduct(product), ProductValidationError);
});

test('rich text preserves current formatting and removes executable and embedded content', () => {
  const safe =
    '<p>Text <strong>bold</strong> <em>italic</em> <u>underline</u></p><ol><li>One</li></ol>';
  assert.equal(sanitizeProductDescription(safe), safe);
  for (const payload of [
    '<script>alert(1)</script><p onclick="evil()">Safe</p>',
    '<img src=x onerror=evil()><svg onload=evil()></svg><p>Safe</p>',
    '<a href="javascript:evil()">Safe</a><iframe srcdoc="evil"></iframe>',
    '<xmp><img src=x onerror=evil()></xmp><p>Safe</p>',
    '<textarea></textarea/><img src=x onerror=evil()><p>Safe</p>',
    '<p style="background:url(javascript:evil())" class="bad">Safe</p>',
  ]) {
    const clean = sanitizeProductDescription(payload);
    assert.doesNotMatch(
      clean,
      /<(?:script|img|svg|iframe|textarea|xmp|a)\b|onerror|onclick|onload|javascript:|style=/i
    );
    assert.match(clean, /Safe/);
  }
  assert.equal(
    sanitizeProductDescription('<p>&lt;sample&gt; &amp; cotton</p>'),
    '<p>&lt;sample&gt; &amp; cotton</p>'
  );
});

test('missing images use the original neutral placeholder and unsafe URLs are rejected', () => {
  for (const value of [undefined, null, [], [''], ' '])
    assert.equal(productImage(value), PRODUCT_PLACEHOLDER);
  for (const value of [
    '//other.test/x',
    '/a/../x',
    '/a%2f../x',
    'data:image/png;base64,x',
    'https://user:pass@example.test/x',
  ])
    assert.equal(isProductImage(value), false);
  for (const value of [
    '/home/products/cream-tunic.jpg',
    PRODUCT_PLACEHOLDER,
    'https://example.test/a.jpg',
  ])
    assert.equal(isProductImage(value), true);
});
