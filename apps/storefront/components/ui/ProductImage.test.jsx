import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import ProductImage from './ProductImage';
import { PRODUCT_PLACEHOLDER } from '@aso-atelier/catalog/images';

vi.mock('next/image', () => ({
  default: ({ alt, ...props }) => (
    // A native element lets the test dispatch a real image load failure.
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={alt} />
  ),
}));

test('missing and failed images use a neutral placeholder and recover for a new source', () => {
  const { rerender } = render(<ProductImage src={[]} alt="Garment" />);
  expect(screen.getByRole('img')).toHaveAttribute('src', PRODUCT_PLACEHOLDER);
  rerender(<ProductImage src="/home/products/cream-tunic.jpg" alt="Garment" />);
  fireEvent.error(screen.getByRole('img'));
  expect(screen.getByRole('img')).toHaveAttribute('src', PRODUCT_PLACEHOLDER);
  rerender(<ProductImage src="/home/products/adire-gown.jpg" alt="Garment" />);
  expect(screen.getByRole('img')).toHaveAttribute(
    'src',
    '/home/products/adire-gown.jpg'
  );
});
