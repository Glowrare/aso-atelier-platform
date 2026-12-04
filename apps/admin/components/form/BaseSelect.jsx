import { useId } from 'react';

const BaseSelect = ({
  labelText,
  value,
  changeHandler,
  name,
  isRequired = true,
  className = '',
  hasError = false,
  children,
}) => {
  const id = useId();
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={`block text-base ${
          isRequired
            ? "after:ml-0.5 after:text-red-500 after:content-['*']"
            : ''
        }`}
      >
        {labelText}
      </label>
      <select
        id={id}
        value={value}
        name={name}
        onChange={changeHandler}
        className={`border ${
          hasError ? 'border-red-500' : 'border-gray-300'
        } rounded-lg p-2 w-full`}
        required={isRequired}
      >
        {children}
      </select>
    </div>
  );
};
export default BaseSelect;
