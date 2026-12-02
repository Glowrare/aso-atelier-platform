import Link from 'next/link';

const StyledLink = ({ linkText, path }) => {
  return (
    <Link
      href={path}
      className="bg-brand-accessible text-white hover:border-black border hover:bg-white hover:text-brand-accessible text-center transition-colors px-4 py-2 text-lg uppercase rounded-full"
    >
      {linkText}
    </Link>
  );
};

export default StyledLink;
