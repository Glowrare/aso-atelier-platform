'use client';

import { useId } from 'react';
import { cn } from './cn.mjs';

export const FormField = ({
  label,
  id,
  appearance = 'storefront',
  hideLabel = false,
  invalid = false,
  errorMessage,
  className,
  inputClassName,
  type = 'text',
  required = false,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  ...rest
}) => {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  const showError = Boolean(invalid && errorMessage);
  const checkbox = appearance === 'admin' && type === 'checkbox';
  const description =
    [describedBy, showError ? errorId : null].filter(Boolean).join(' ') ||
    undefined;

  return (
    <div className={className}>
      <label
        htmlFor={fieldId}
        className={cn(
          'text-base',
          hideLabel ? 'sr-only' : 'block',
          required && "after:ml-0.5 after:text-red-500 after:content-['*']",
          checkbox && 'order-1',
        )}
      >
        {label}
      </label>
      <input
        {...rest}
        id={fieldId}
        type={type}
        required={required}
        aria-invalid={invalid ? true : ariaInvalid}
        aria-describedby={description}
        className={cn(
          'border p-2',
          invalid ? 'border-red-500' : 'border-gray-300',
          appearance === 'storefront' ? 'bg-gray-300' : 'rounded-lg',
          checkbox ? 'order-0 w-5 h-5 shrink-0' : 'w-full',
          inputClassName,
        )}
      />
      {showError && (
        <div id={errorId} className="text-red-500 text-sm mt-1">
          {errorMessage}
        </div>
      )}
    </div>
  );
};
