'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NavLink = ({ href, children, ...props }) => {
  const pathname = usePathname();

  const isActive = pathname === href;

  return (
    <Link
      href={href}
      {...props}
      className={`${
        isActive ? 'text-brand-accessible' : 'text-black'
      } hover:text-brand-accessible py-3 lg:py-0 px-5 lg:px-0 uppercase font-bold text-sm`}
    >
      {children}
    </Link>
  );
};

export default NavLink;
