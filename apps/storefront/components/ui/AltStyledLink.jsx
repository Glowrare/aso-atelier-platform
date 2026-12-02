import Link from 'next/link';

const AltStyledLink = ({ linkText, path }) => {
  return (
    <Link
      href={path}
      className="bg-transparent text-black border-black border hover:bg-black hover:text-white font-bold transition-colors px-4 py-2 text-lg"
    >
      {linkText}
    </Link>
  );
};

export default AltStyledLink;
