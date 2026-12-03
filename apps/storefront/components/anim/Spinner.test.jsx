import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import Spinner from '@/components/anim/Spinner';

test('renders a visible spinning SVG with default dimensions', () => {
  const { container } = render(<Spinner spinnerColor="text-current" />);
  const spinner = container.querySelector('svg');
  expect(spinner).toBeVisible();
  expect(spinner).toHaveClass('animate-spin', 'h-5', 'w-5', 'text-current');
  expect(spinner).toHaveAttribute('viewBox', '0 0 24 24');
});

test('uses caller-supplied dimensions and colour instead of the defaults', () => {
  const { container } = render(
    <Spinner spinnerHeight="h-8" spinnerWidth="w-10" spinnerColor="text-white" />,
  );
  const spinner = container.querySelector('svg');
  expect(spinner).toHaveClass('h-8', 'w-10', 'text-white');
  expect(spinner).not.toHaveClass('h-5', 'w-5');
});

test('preserve the default for a dimension not supplied', () => {
  const {container, rerender} = render(<Spinner spinnerHeight="h-8" spinnerColor="text-current" />);
  expect(container.querySelector('svg')).toHaveClass('h-8', 'w-5');
  rerender(<Spinner spinnerWidth="w-10" spinnerColor="text-current" />)
  expect(container.querySelector('svg')).toHaveClass('h-5', 'w-10');
})
