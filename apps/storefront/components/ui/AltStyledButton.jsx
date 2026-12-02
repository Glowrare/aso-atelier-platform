import { Button } from '@aso-atelier/ui';

const AltStyledButton = ({
  isSubmitBtn = false,
  clickHandler,
  btnText,
  isDisabled = false,
}) => {
  return (
    <Button
      appearance="storefront"
      variant="secondary"
      type={isSubmitBtn ? 'submit' : 'button'}
      disabled={isDisabled}
      onClick={isSubmitBtn ? undefined : clickHandler}
    >
      {btnText}
    </Button>
  );
};

export default AltStyledButton;
