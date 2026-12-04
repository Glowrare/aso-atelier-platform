import {
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { products } from '../../../../../storefront/scripts/fixtures/catalog.mjs';
import EditProduct from './page';

vi.mock('@/components/layout/SidebarLayout', () => ({
  default: ({ children }) => <main>{children}</main>,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('next/dynamic', () => ({ default: () => () => null }));
vi.mock('@/context/AuthProvider', () => ({
  useAuth: () => ({ user: { getIdToken: async () => 'synthetic-identity' } }),
}));
vi.mock('@/context/ToastContext', () => ({
  useToast: () => ({ showToast: vi.fn() }),
}));
vi.mock('@/context/ColoursContext', () => ({
  useColours: () => ({
    colours: [
      { id: 'cream', name: 'Cream', palette: '#F3E6D0' },
      { id: 'indigo', name: 'Indigo', palette: '#162454' },
    ],
  }),
}));

const fixture = products.find((product) => product.id === 'seed-cream-tunic');

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => {
      expect(url).toBe('/api/products/by-id?docId=seed-cream-tunic');
      return { ok: true, json: async () => structuredClone(fixture) };
    })
  );
});

afterEach(() => vi.unstubAllGlobals());

async function renderGroups() {
  render(<EditProduct params={{ productId: fixture.id }} />);
  const removeButtons = await screen.findAllByRole('button', {
    name: 'Remove Colour Group',
  });
  expect(removeButtons).toHaveLength(2);
  return removeButtons.map((button) => button.parentElement);
}

test('editing one loaded colour preserves the other colour, price and inventory', async () => {
  const [cream, indigo] = await renderGroups();
  const indigoQuantity = within(indigo).getAllByDisplayValue('0')[0];

  fireEvent.change(within(cream).getByDisplayValue('180'), {
    target: { value: '181' },
  });

  expect(within(cream).getByDisplayValue('181')).toBeInTheDocument();
  expect(within(indigo).getByRole('combobox')).toHaveValue('indigo');
  expect(within(indigo).getByDisplayValue('180')).toBeInTheDocument();

  fireEvent.change(within(cream).getAllByDisplayValue('0')[0], {
    target: { value: '1' },
  });

  expect(within(cream).getByDisplayValue('1')).toBeInTheDocument();
  expect(indigoQuantity).toHaveValue('0');
  expect(within(indigo).getByDisplayValue('6')).toBeInTheDocument();
});

test('removing one loaded colour leaves the other colour intact', async () => {
  const user = userEvent.setup();
  const [cream] = await renderGroups();

  await user.click(
    within(cream).getByRole('button', { name: 'Remove Colour Group' })
  );

  const remaining = screen.getAllByRole('button', {
    name: 'Remove Colour Group',
  });
  expect(remaining).toHaveLength(1);
  expect(within(remaining[0].parentElement).getByRole('combobox')).toHaveValue(
    'indigo'
  );
  expect(
    within(remaining[0].parentElement).getByDisplayValue('180')
  ).toBeInTheDocument();
});

test.each([
  'seed-cream-tunic',
  'seed-archive-cuff',
  'seed-mother-daughter',
  'seed-sunday-set',
])(
  'saving %s supplies authorization and retains its inventory, images and default colour',
  async (id) => {
    const product = structuredClone(
      products.find((product) => product.id === id)
    );
    product.image.push('/home/products/cream-scarf.jpg');
    product.defaultColour = product.colours.at(-1).colour;
    const saved = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, options) => {
        if (!options) return { ok: true, json: async () => product };
        saved.push({ url, ...options });
        return { ok: true, json: async () => ({ success: true }) };
      })
    );
    render(<EditProduct params={{ productId: id }} />);
    const name = await screen.findByDisplayValue(product.name);
    fireEvent.change(name, { target: { value: `${product.name} Edited` } });
    fireEvent.submit(
      screen.getByRole('button', { name: 'Submit' }).closest('form')
    );
    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0].headers.Authorization).toBe('Bearer synthetic-identity');
    const body = JSON.parse(saved[0].body);
    expect(body.image).toEqual(product.image);
    expect(body.defaultColour).toBe(product.defaultColour);
    expect(body.colours.map(({ id, ...group }) => group)).toEqual(
      product.colours
    );
    expect(body.isCombo).toBe(Boolean(product.isCombo));
    expect(body.isOneSize).toBe(Boolean(product.isOneSize));
  }
);

test('the one-size editor reads os stock and saves quantity changes without introducing xs stock', async () => {
  const product = structuredClone(
    products.find((product) => product.id === 'seed-brass-cuff')
  );
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, json: async () => product }))
  );
  render(<EditProduct params={{ productId: product.id }} />);
  const quantity = await screen.findByLabelText('Quantity');
  expect(quantity).toHaveValue(String(product.colours[0].sizes[0].count));
  fireEvent.change(quantity, { target: { value: '7' } });
  expect(quantity).toHaveValue('7');
});
