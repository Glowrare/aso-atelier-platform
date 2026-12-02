import Link from 'next/link';

const FooterLink = ({ href, children, ...props }) => {
  return (
    <Link
      href={href}
      {...props}
      className="hover:text-brand"
    >
      {children}
    </Link>
  );
};

export default FooterLink;
