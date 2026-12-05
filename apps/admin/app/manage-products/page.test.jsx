import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
  expect(screen.getByRole('link', { name: '+ Add New' })).toHaveAttribute('href', '/manage-products/add');
  expect(within((await screen.findByText('Cream Tunic')).closest('tr')).getByRole('link', { name: 'View' }))
    .toHaveAttribute('href', '/manage-products/edit/seed-cream-tunic');
  expect(screen.getByLabelText('CSV file')).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Import CSV' })).toBeDisabled();
  expect(fetch).toHaveBeenCalledExactlyOnceWith('/api/products');
});

test('list retry requests only products without activating the unavailable panel', async () => {
  const user = userEvent.setup();
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'Try again' }) })
    .mockResolvedValueOnce({ ok: true, json: async () => products.slice(0, 1) }));
  render(<ManageProducts />);
  await user.click(await screen.findByRole('button', { name: 'Try again' }));
  await waitFor(() => expect(fetch.mock.calls).toEqual([['/api/products'], ['/api/products']]));
  expect(screen.getByRole('button', { name: 'Import CSV' })).toBeDisabled();
});
