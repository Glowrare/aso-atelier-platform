'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Fragment } from 'react';

const Breadcrumb = ({ base }) => {
  const pathname = usePathname();
  const pathSegments = pathname.split('/').filter((segment) => segment);

  // Determine where to start the breadcrumbs based on the base prop
  const startIndex = base ? pathSegments.indexOf(base) : 0;
  const segments = pathSegments.slice(startIndex >= 0 ? startIndex : 0);

  const buildBreadcrumbs = () => {
    return segments.map((segment, index) => {
      const href = '/' + segments.slice(0, index + 1).join('/');

      const isLast = index === segments.length - 1;

      return isLast ? (
        <span key={href} className="text-gray-500 capitalize">
          {decodeURIComponent(segment.replace(/-/g, ' '))}
        </span>
      ) : (
        <Link
          key={href}
          href={href}
          className="text-brand-accessible hover:underline capitalize"
        >
          {decodeURIComponent(segment.replace(/-/g, ' '))}
        </Link>
      );
    });
  };

  return (
    <nav aria-label="breadcrumb" className="text-sm">
      <ol className="flex items-center space-x-2">
        {buildBreadcrumbs().map((breadcrumb, index) => (
          <Fragment key={index}>
            {breadcrumb}
            {index !== segments.length - 1 && (
              <li className="text-gray-500">/</li>
            )}
          </Fragment>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumb;
