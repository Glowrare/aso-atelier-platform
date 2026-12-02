import { FormField } from '@aso-atelier/ui';

const BaseInput = ({
  labelText,
  type = 'text',
  value,
  changeHandler,
  name,
  placeholder = '',
  isRequired = true,
  className = '',
  hasError = false,
  ...rest
}) => {
  return (
    <FormField
      appearance="admin"
      label={labelText}
      type={type}
      value={value}
      onChange={changeHandler}
      name={name}
      placeholder={placeholder}
      required={isRequired}
      className={className}
      invalid={Boolean(hasError)}
      {...rest}
    />
  );
};
export default BaseInput;
