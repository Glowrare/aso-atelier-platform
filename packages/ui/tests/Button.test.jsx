import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { Button } from '../src/index.js';

test('default action does not submit, explicit submit does', async () => {
  const user = userEvent.setup();
  const submit = vi.fn((e) => e.preventDefault());
  const click = vi.fn();

  render(
    <form onSubmit={submit}>
      <Button onClick={click}>Add colour</Button>
      <Button type="submit">Save</Button>
    </form>,
  );

  await user.click(screen.getByRole('button', { name: 'Add colour' }));
  expect(click).toHaveBeenCalledTimes(1);
  expect(submit).not.toHaveBeenCalled();

  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(submit).toHaveBeenCalledTimes(1);
});

test('disabled state and content can change', async () => {
  const user = userEvent.setup();
  const click = vi.fn();
  const { rerender } = render(
    <Button disabled onClick={click}>
      Out of stock
    </Button>,
  );
  const button = screen.getByRole('button', { name: 'Out of stock' });
  expect(button).toBeDisabled();
  expect(button).toHaveClass(
    'disabled:cursor-not-allowed',
    'disabled:pointer-events-none',
    'focus-visible:outline',
  );

  rerender(<Button onClick={click}>Add to Cart</Button>);
  await user.click(screen.getByRole('button', { name: 'Add to Cart' }));
  expect(click).toHaveBeenCalledTimes(1);
});

test('appearance preserves secondary styling', () => {
  render(
    <>
      <Button variant="secondary">Reset</Button>
      <Button appearance="admin" variant="secondary">
        Edit
      </Button>
    </>,
  );

  expect(screen.getByRole('button', { name: 'Reset' })).toHaveClass(
    'uppercase',
    'border-black',
  );
  expect(screen.getByRole('button', { name: 'Edit' })).toHaveClass(
    'border-brand-accessible',
  );
  expect(screen.getByRole('button', { name: 'Edit' })).not.toHaveClass(
    'uppercase',
  );
});
