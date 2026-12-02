'use client';

import { cn } from './cn.mjs';

const base =
  'text-lg rounded-full transition-colors px-4 py-2 border ' +
  'disabled:cursor-not-allowed disabled:opacity-20 disabled:pointer-events-none ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

const styles = {
  storefront: {
    primary:
      'bg-brand-accessible text-white hover:border-black border hover:bg-white hover:text-brand-accessible uppercase',
    secondary:
      'bg-transparent text-black border-black border hover:bg-black hover:text-white uppercase',
  },
  admin: {
    primary:
      'bg-brand-accessible text-white border border-brand-accessible hover:bg-white hover:text-brand-accessible',
    secondary:
      'bg-transparent text-brand-accessible border border-brand-accessible hover:bg-brand-accessible hover:text-white',
  },
};

export const Button = ({
  children,
  variant = 'primary',
  appearance = 'storefront',
  type = 'button',
  disabled = false,
  className,
  ...rest
}) => {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      className={cn(base, styles[appearance][variant], className)}
    >
      {children}
    </button>
  );
};
