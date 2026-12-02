import { render, screen } from '@testing-library/react';
import { test } from 'vitest';
import { FormField } from '../src/index.js';
import { expect } from 'vitest';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

test('labels, explicit IDs and repeated fields', () => {
  render(
    <>
      <FormField label="Price" />
      <FormField label="Price" />
      <FormField label="Email" id="email" hideLabel readOnly />
    </>,
  );

  const [a, b] = screen.getAllByLabelText('Price');
  expect(a.id).toBeTruthy();
  expect(a.id).not.toBe(b.id);

  const email = screen.getByLabelText('Email');
  expect(email).toHaveAttribute('id', 'email');
  expect(email).toHaveAttribute('readonly');
  expect(email).not.toBeRequired();
});

test('name events, required state and error association', async () => {
  const user = userEvent.setup();
  const change = vi.fn((e) => [e.target.name, e.target.value]);

  render(
    <>
      <span id="hint">Use a demo address</span>
      <FormField
        label="Email"
        name="email"
        required
        invalid
        errorMessage="Invalid email"
        aria-describedby="hint"
        onChange={change}
      />
    </>,
  );

  const input = screen.getByRole('textbox', { name: /Email/ });
  expect(input).toBeRequired();
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(input).toHaveAccessibleDescription('Use a demo address Invalid email');

  await user.type(input, 'a');
  expect(change).toHaveReturnedWith(['email', 'a']);
});

test('admin uncontrolled checkbox forwards value and checked', async () => {
  const user = userEvent.setup();
  const change = vi.fn((e) => [e.target.value, e.target.checked]);

  render(
    <FormField
      label="African"
      appearance="admin"
      type="checkbox"
      value="African"
      name="subcategory"
      onChange={change}
    />,
  );

  const input = screen.getByRole('checkbox', { name: 'African' });
  expect(input).not.toBeChecked();
  await user.click(screen.getByText('African'));
  expect(input).toBeChecked();
  expect(change).toHaveReturnedWith(['African', true]);
});

test('controlled checkbox reflects rerendered checked state', () => {
  const change = vi.fn();
  const field = (checked) => (
    <FormField
      label="One size"
      type="checkbox"
      appearance="admin"
      checked={checked}
      value="one-size"
      onChange={change}
    />
  );
  const { rerender } = render(field(true));
  const input = screen.getByRole('checkbox', { name: 'One size' });
  expect(input).toBeChecked();
  rerender(field(false));
  expect(input).not.toBeChecked();
  expect(input).toHaveAttribute('value', 'one-size');
});

test('preserves zero, blank value and border-only invalid state', () => {
  const field = (value) => (
    <FormField label="Quantity" value={value} invalid onChange={() => {}} />
  );
  const { rerender } = render(field(0));
  const input = screen.getByLabelText('Quantity');
  expect(input).toHaveValue('0');
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(input).not.toHaveAttribute('aria-describedby');
  rerender(field(''));
  expect(input).toHaveValue('');
});
