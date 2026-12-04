import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import AddProduct from './page';

vi.mock('@/components/layout/SidebarLayout', () => ({
  default: ({ children }) => <main>{children}</main>,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('next/dynamic', () => ({
  default:
    () =>
    ({ value, onChange }) => (
      <textarea
        aria-label="Description editor"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    ),
}));
vi.mock('@/context/AuthProvider', () => ({
  useAuth: () => ({ user: { getIdToken: async () => 'synthetic-identity' } }),
}));
vi.mock('@/context/ToastContext', () => ({
  useToast: () => ({ showToast: vi.fn() }),
}));
vi.mock('@/context/ColoursContext', () => ({
  useColours: () => ({ colours: [{ id: 'cream', name: 'Cream' }] }),
}));
afterEach(() => vi.unstubAllGlobals());

test.each(['Men', 'Accessories', 'Matching'])(
  'creating %s uses the shared model and authenticated request',
  async (category) => {
    const saved = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, options) => {
        saved.push(options);
        return { ok: true, json: async () => ({ success: true }) };
      })
    );
    render(<AddProduct />);
    fireEvent.change(screen.getByLabelText('Product Name'), {
      target: { value: 'Synthetic garment' },
    });
    fireEvent.change(screen.getByLabelText('Category'), {
      target: { value: category },
    });
    if (category === 'Accessories')
      fireEvent.click(screen.getByLabelText('Available in only One Size?'));
    else
      fireEvent.click(
        screen.getByLabelText(
          category === 'Matching' ? 'African Print' : 'Aso Tops'
        )
      );
    if (category !== 'Matching') {
      fireEvent.click(screen.getByRole('button', { name: '+ Add New Colour' }));
      fireEvent.change(screen.getByRole('combobox', { name: /Colour:/ }), {
        target: { value: 'cream' },
      });
    }
    fireEvent.change(screen.getByLabelText('Price'), {
      target: { value: '125' },
    });
    fireEvent.change(screen.getByLabelText('Description editor'), {
      target: { value: '<p>Synthetic description</p>' },
    });
    fireEvent.submit(
      screen.getByRole('button', { name: 'Submit' }).closest('form')
    );
    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0].headers.Authorization).toBe('Bearer synthetic-identity');
    const product = JSON.parse(saved[0].body);
    expect(product.category).toBe(category);
    expect(product.image).toEqual([]);
    if (category === 'Accessories')
      expect(product.colours[0].sizes).toEqual([{ id: 'os', count: 0 }]);
    if (category === 'Matching')
      expect(Object.keys(product.colours[0].sizes)).toEqual(['Women', 'Kids']);
  }
);
