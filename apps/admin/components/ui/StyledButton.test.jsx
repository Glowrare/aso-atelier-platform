import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import StyledButton from './StyledButton';

test('legacy submit omits clickHandler', async () => {
  const user = userEvent.setup();
  const click = vi.fn();
  const submit = vi.fn((e) => e.preventDefault());
  render(
    <form onSubmit={submit}>
      <StyledButton isSubmitBtn btnText="Save" clickHandler={click} />
    </form>,
  );
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(submit).toHaveBeenCalledTimes(1);
  expect(click).not.toHaveBeenCalled();
});
