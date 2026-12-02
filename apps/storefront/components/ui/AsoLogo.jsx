import Link from 'next/link';

const AsoLogo = ({
  lightMode = false,
  className = '',
  isResponsive = false,
}) => {
  return (
    <Link href="/" className={`flex items-center gap-2 ${className}`}>
      <span
        className={`font-inter ${
          isResponsive ? 'text-3xl md:text-4xl' : 'text-4xl'
        } text-brand`}
      >
        ASO
      </span>
      <span
        className={`font-italianno  ${
          isResponsive ? 'text-4xl md:text-5xl' : 'text-5xl'
        } font-normal ${lightMode ? 'text-white' : 'text-black'}`}
      >
        atelier
      </span>
    </Link>
  );
};
export default AsoLogo;
