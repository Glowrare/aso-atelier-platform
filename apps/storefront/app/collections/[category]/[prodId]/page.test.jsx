import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { products } from '../../../../scripts/fixtures/catalog.mjs';
import ProductView from './page';

const { router, addToCart } = vi.hoisted(() => ({
  router: { replace: vi.fn() },
  addToCart: vi.fn(),
}));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/context/CartContext', () => ({ useCart: () => ({ addToCart }) }));
vi.mock('@/context/ColoursContext', () => ({
  useColours: () => ({
    loading: false,
    colours: [{ id: 'cream' }, { id: 'indigo' }],
  }),
}));
vi.mock('@/components/layout/MainLayout', () => ({
  default: ({ children }) => <main>{children}</main>,
}));
vi.mock('@/components/ui/ProductImage', () => ({
  default: ({ alt }) => <div role="img" aria-label={alt} />,
}));
vi.mock('@/components/cards/ProductCard', () => ({ default: () => null }));
vi.mock('@/components/form/ColourSelect', () => ({
  default: ({ colourObj, changeHandler }) => (
    <button onClick={() => changeHandler(colourObj.colour)}>
      {colourObj.colour}
    </button>
  ),
}));
afterEach(() => vi.unstubAllGlobals());

test('switching from a sold-out colour selects a size ID with stock and permits the correct cart item', async () => {
  const product = structuredClone(
    products.find((product) => product.id === 'seed-cream-tunic')
  );
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => ({
      ok: true,
      json: async () =>
        url.includes('/api/reviews')
          ? { reviews: [], totalReviews: 0, averageRating: 0 }
          : { primaryProduct: product, similarProducts: [] },
    }))
  );
  render(<ProductView params={{ category: 'Men', prodId: product.id }} />);
  const soldOut = await screen.findByRole('button', { name: 'Out of stock' });
  expect(soldOut).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'indigo' }));
  const add = await screen.findByRole('button', { name: 'Add to Cart' });
  expect(add).toBeEnabled();
  fireEvent.click(add);
  const available = product.colours[1].sizes.find((size) => size.count > 0);
  await waitFor(() =>
    expect(addToCart).toHaveBeenCalledWith(
      expect.objectContaining({
        selectedColour: 'indigo',
        size: available.id,
        maxQty: available.count,
      })
    )
  );
});
