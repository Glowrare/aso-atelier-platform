import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { colours, products } from '../apps/storefront/scripts/fixtures/catalog.mjs';

test('synthetic products use valid catalog fields and existing local images', () => {
  const colourIds = new Set(colours.map(({ id }) => id));
  assert.equal(products.length, 60);
  assert.equal(new Set(products.map(({ id }) => id)).size, products.length);
  assert.deepEqual([...new Set(products.map(({ category }) => category))].sort(),
    ['Accessories', 'Kids', 'Matching', 'Men', 'Women']);
  for (const product of products) {
    assert.match(product.id, /^seed-/);
    assert.ok(product.name && product.description);
    assert.ok(product.subcategory.every(value => ['African', 'Tops', 'Dresses'].includes(value)));
    assert.ok(product.colours.some(({ colour }) => colour === product.defaultColour));
    for (const image of product.image) {
      assert.match(image, /^\/home\/products\/[a-z-]+\.jpg$/);
      assert.ok(fs.existsSync(new URL(`../apps/storefront/public${image}`, import.meta.url)), image);
    }
    for (const variant of product.colours) {
      assert.ok(colourIds.has(variant.colour));
      assert.ok(Number.isFinite(variant.price) && variant.price > 0);
      const groups = product.isCombo ? Object.values(variant.sizes) : [variant.sizes];
      if (product.isCombo) assert.equal(groups.length, 2);
      for (const sizes of groups) {
        assert.deepEqual(sizes.map(({ id }) => id), product.isOneSize ? ['os'] : ['xs', 's', 'm', 'l', 'xl', 'xxl']);
        assert.ok(sizes.every(({ count }) => Number.isInteger(count) && count >= 0));
      }
    }
  }
});

test('fixtures cover mixed stock, sold-out, one-size, matching and top/bottom editing scenarios', () => {
  const tunic = products.find(({ id }) => id === 'seed-cream-tunic');
  assert.ok(tunic.colours[0].sizes.every(({ count }) => count === 0));
  assert.ok(tunic.colours[1].sizes.some(({ count }) => count > 0));
  assert.ok(tunic.colours[1].sizes.some(({ count }) => count === 0));
  assert.equal(tunic.colours[0].price, tunic.colours[1].price);
  assert.ok(products.find(({ id }) => id === 'seed-archive-tunic').colours[0].sizes.every(({ count }) => count === 0));
  assert.ok(products.some(product => product.isOneSize && product.colours[0].sizes[0].count > 0));
  assert.ok(products.some(product => product.isOneSize && product.colours[0].sizes[0].count === 0));
  for (const product of products.filter(({ comboType }) => comboType === 'topBottom')) {
    assert.notEqual(product.category, 'Matching'); // Admin exposes Top/Bottom for garment categories.
    assert.deepEqual(Object.keys(product.colours[0].sizes), ['Top', 'Bottom']);
  }
  assert.ok(products.some(({ category, isCombo }) => category === 'Matching' && isCombo));
});

test('seed refuses production mode before contacting any service', () => {
  const result = spawnSync(process.execPath, ['apps/storefront/scripts/seed.mjs'], {
    cwd: new URL('..', import.meta.url),
    env: { ...process.env, NODE_ENV: 'production' }, encoding: 'utf8', timeout: 10000,
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /only available in local development/);
});
