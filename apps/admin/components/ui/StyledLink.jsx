import Link from 'next/link';

const StyledLink = ({ linkText, path }) => {
  return (
    <Link
      href={path}
      className="bg-brand-accessible text-white border border-brand-accessible hover:bg-white hover:text-brand-accessible text-center transition-colors rounded-full px-4 py-2 text-lg"
    >
      {linkText}
    </Link>
  );
};

export default StyledLink;
