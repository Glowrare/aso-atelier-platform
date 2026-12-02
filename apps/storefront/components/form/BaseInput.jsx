import { FormField } from '@aso-atelier/ui';

const BaseInput = ({
  labelText,
  hideLabel = false,
  type = 'text',
  value,
  changeHandler,
  name,
  placeholder = '',
  isRequired = true,
  className = '',
  hasError = false,
  errorMessage = '',
  readOnly = false,
}) => {
  return (
    <FormField
      appearance="storefront"
      label={labelText}
      hideLabel={hideLabel}
      type={type}
      value={value}
      onChange={changeHandler}
      name={name || String(value)}
      placeholder={placeholder || labelText}
      required={isRequired}
      className={className}
      invalid={Boolean(hasError)}
      errorMessage={errorMessage}
      readOnly={readOnly}
    />
  );
};
export default BaseInput;
