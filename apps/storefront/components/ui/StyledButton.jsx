import { Button } from '@aso-atelier/ui';

const StyledButton = ({
  isSubmitBtn = false,
  clickHandler,
  btnText,
  isDisabled = false,
}) => {
  return (
    <Button
      appearance="storefront"
      variant="primary"
      type={isSubmitBtn ? 'submit' : 'button'}
      disabled={isDisabled}
      onClick={isSubmitBtn ? undefined : clickHandler}
    >
      {btnText}
    </Button>
  );
};

export default StyledButton;
