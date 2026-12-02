import Container from './Container';
import AsoLogo from '../ui/AsoLogo';

const Header = () => {
  return (
    <header className="py-6 text-lg">
      <Container>
        <AsoLogo className="hidden lg:block" />
        <AsoLogo className="block lg:hidden" isResponsive={true} />
      </Container>
    </header>
  );
};

export default Header;
