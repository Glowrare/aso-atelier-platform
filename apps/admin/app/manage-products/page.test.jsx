import { render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { products } from '../../../storefront/scripts/fixtures/catalog.mjs';
import ManageProducts from './page';

vi.mock('@/components/layout/SidebarLayout', () => ({
  default: ({ children }) => <main>{children}</main>,
}));
afterEach(() => vi.unstubAllGlobals());

test('availability uses actual stock for standard, one-size and grouped products', async () => {
  const cases = [
    ['seed-cream-tunic', 'In stock'],
    ['seed-archive-tunic', 'Out of stock'],
    ['seed-brass-cuff', 'In stock'],
    ['seed-archive-cuff', 'Out of stock'],
    ['seed-mother-daughter', 'In stock'],
    ['seed-archive-match', 'Out of stock'],
  ];
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      json: async () =>
        products.filter((product) => cases.some(([id]) => id === product.id)),
    }))
  );
  render(<ManageProducts />);
  for (const [id, state] of cases) {
    const name = products.find((product) => product.id === id).name;
    const row = (await screen.findByText(name)).closest('tr');
    expect(within(row).getByText(state)).toBeInTheDocument();
  }
});
