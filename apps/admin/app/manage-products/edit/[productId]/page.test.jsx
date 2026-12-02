import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { products } from '../../../../../storefront/scripts/fixtures/catalog.mjs';
import EditProduct from './page';

vi.mock('@/components/layout/SidebarLayout', () => ({
  default: ({ children }) => <main>{children}</main>,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('next/dynamic', () => ({ default: () => () => null }));
vi.mock('@/context/AuthProvider', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/context/ToastContext', () => ({ useToast: () => ({ showToast: vi.fn() }) }));
vi.mock('@/context/ColoursContext', () => ({
  useColours: () => ({
    colours: [
      { id: 'cream', name: 'Cream', palette: '#F3E6D0' },
      { id: 'indigo', name: 'Indigo', palette: '#162454' },
    ],
  }),
}));

const fixture = products.find(product => product.id === 'seed-cream-tunic');

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async url => {
    expect(url).toBe('/api/products/by-id?docId=seed-cream-tunic');
    return { ok: true, json: async () => structuredClone(fixture) };
  }));
});

afterEach(() => vi.unstubAllGlobals());

async function renderGroups() {
  render(<EditProduct params={{ productId: fixture.id }} />);
  const removeButtons = await screen.findAllByRole('button', { name: 'Remove Colour Group' });
  expect(removeButtons).toHaveLength(2);
  return removeButtons.map(button => button.parentElement);
}

test('editing one loaded colour preserves the other colour, price and inventory', async () => {
  const [cream, indigo] = await renderGroups();
  const indigoQuantity = within(indigo).getAllByDisplayValue('0')[0];

  fireEvent.change(within(cream).getByDisplayValue('180'), { target: { value: '181' } });

  expect(within(cream).getByDisplayValue('181')).toBeInTheDocument();
  expect(within(indigo).getByRole('combobox')).toHaveValue('indigo');
  expect(within(indigo).getByDisplayValue('180')).toBeInTheDocument();

  fireEvent.change(within(cream).getAllByDisplayValue('0')[0], { target: { value: '1' } });

  expect(within(cream).getByDisplayValue('1')).toBeInTheDocument();
  expect(indigoQuantity).toHaveValue('0');
  expect(within(indigo).getByDisplayValue('6')).toBeInTheDocument();
});

test('removing one loaded colour leaves the other colour intact', async () => {
  const user = userEvent.setup();
  const [cream] = await renderGroups();

  await user.click(within(cream).getByRole('button', { name: 'Remove Colour Group' }));

  const remaining = screen.getAllByRole('button', { name: 'Remove Colour Group' });
  expect(remaining).toHaveLength(1);
  expect(within(remaining[0].parentElement).getByRole('combobox')).toHaveValue('indigo');
  expect(within(remaining[0].parentElement).getByDisplayValue('180')).toBeInTheDocument();
});
