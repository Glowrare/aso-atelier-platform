import { products } from '../../apps/storefront/scripts/fixtures/catalog.mjs';

export function productFixture(id = 'seed-cream-tunic', changes = {}) {
  const source = products.find((product) => product.id === id);
  if (!source) throw new Error('Unknown synthetic product fixture');
  const { id: documentId, ...data } = structuredClone(source);
  return { ...data, ...changes };
}
