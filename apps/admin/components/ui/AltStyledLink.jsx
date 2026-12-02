import Link from 'next/link';

const AltStyledLink = ({ linkText, path }) => {
  return (
    <Link
      href={path}
      className="bg-transparent text-brand-accessible border border-brand-accessible hover:bg-brand-accessible hover:text-white font-bold transition-colors rounded-full px-4 py-2 text-lg"
    >
      {linkText}
    </Link>
  );
};

export default AltStyledLink;
