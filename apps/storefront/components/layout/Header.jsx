'use client';

import Link from 'next/link';
import Container from './Container';
import Image from 'next/image';
import NavLink from '../ui/NavLink';
import { useCart } from '@/context/CartContext';
import AsoLogo from '../ui/AsoLogo';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthProvider';
import { usePathname, useRouter } from 'next/navigation';

const Header = () => {
  const { itemCount } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [showMenu, setShowMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useAuth();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true); // Ensures the component is hydrated
  }, []);

  useEffect(() => {
    setShowMenu(false);
  }, [pathname]);

  const searchHandler = (e) => {
    e.preventDefault();
    setShowMenu(false);
    if (searchQuery.trim() === '') return;

    router.push(`/search-collection?sq=${searchQuery}`);
    setSearchQuery('');
  };

  return (
    <div>
      <div className="bg-brand-accessible text-white text-sm tracking-wide">
        <Container classes="py-1 text-center">
          FREE STANDARD SHIPPING ON ORDERS OVER $160
        </Container>
      </div>
      <header className="py-6 text-lg">
        <Container>
          <div className="flex justify-between">
            <AsoLogo className="block lg:hidden" isResponsive={true} />
            <button
              type="button"
              className="uppercase text-xl font-bold p-6 block lg:hidden"
              onClick={() => setShowMenu(true)}
            >
              Menu
            </button>
          </div>
          <nav
            className={`fixed inset-y-0 right-0 z-10 flex min-w-80 flex-col gap-4 overflow-y-auto border-t-8 border-t-brand bg-white py-10 transition-transform duration-500 lg:static lg:inset-auto lg:z-auto lg:min-w-0 lg:translate-x-0 lg:overflow-visible lg:border-t-0 lg:bg-transparent lg:py-0 ${
              showMenu ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
            }`}
          >
            <button
              type="button"
              className="block lg:hidden uppercase font-bold text-right px-5"
              onClick={() => setShowMenu(false)}
            >
              Close
            </button>
            <div className="flex justify-between flex-col lg:flex-row items-start lg:items-center order-2 lg:order-1">
              <div className="flex gap-4 items-center justify-start">
                <AsoLogo className="hidden lg:block" />
                <div className="flex gap-4 flex-col lg:flex-row">
                  <NavLink
                    onClick={() => setShowMenu(false)}
                    href="/collections/Women"
                  >
                    Women
                  </NavLink>
                  <NavLink
                    onClick={() => setShowMenu(false)}
                    href="/collections/Men"
                  >
                    Men
                  </NavLink>
                  <NavLink
                    onClick={() => setShowMenu(false)}
                    href="/collections/Kids"
                  >
                    Kids
                  </NavLink>
                </div>
              </div>
              <div className="flex gap-4 items-start lg lg:items-center justify-start flex-col lg:flex-row ps-5 lg:ps-0">
                <form
                  className="relative order-2 lg:order-1"
                  onSubmit={searchHandler}
                >
                  <input
                    type="search"
                    placeholder="Search"
                    className="border border-black rounded-lg p-2"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button
                    type="submit "
                    className="absolute right-0 top-0 p-2 h-full"
                  >
                    <Image
                      src="/icons/boxicons/search.svg"
                      alt=""
                      width={24}
                      height={24}
                    />
                  </button>
                </form>
                <div className="hidden lg:block">CA</div>
                <Link
                  onClick={() => setShowMenu(false)}
                  href={user ? '/my-account' : '/login'}
                >
                  <Image
                    src="/icons/boxicons/user.svg"
                    height={38}
                    width={38}
                    alt="Login"
                  />
                </Link>
                <Link onClick={() => setShowMenu(false)} href="#">
                  <Image
                    src="/icons/boxicons/heart.svg"
                    height={38}
                    width={38}
                    alt="Wishlist"
                  />
                </Link>
                <Link
                  href="/cart"
                  className="relative"
                  onClick={() => setShowMenu(false)}
                >
                  <Image
                    src="/icons/boxicons/cart.svg"
                    height={38}
                    width={38}
                    alt="Cart"
                  />
                  <span className="absolute px-2 text-sm font-bold bg-black rounded-full text-white top-0 right-1 transform translate-x-1/2 -translate-y-1/2">
                    {
                      isHydrated
                        ? itemCount
                        : '' /* Show empty until hydrated */
                    }
                  </span>
                </Link>
              </div>
            </div>
            <div className="flex gap-4 flex-col lg:flex-row order-1 lg:order-2">
              <NavLink
                onClick={() => setShowMenu(false)}
                href="/collections/African"
              >
                African Print
              </NavLink>
              <NavLink
                onClick={() => setShowMenu(false)}
                href="/collections/Dresses"
              >
                Dresses
              </NavLink>
              <NavLink
                onClick={() => setShowMenu(false)}
                href="/collections/Matching"
              >
                Matching Sets
              </NavLink>
              <NavLink
                onClick={() => setShowMenu(false)}
                href="/collections/Tops"
              >
                Tops
              </NavLink>
              <NavLink
                onClick={() => setShowMenu(false)}
                href="/collections/Accessories"
              >
                Accessories
              </NavLink>
              <NavLink onClick={() => setShowMenu(false)} href="/aso-custom">
                Aso Custom
              </NavLink>
              <NavLink onClick={() => setShowMenu(false)} href="#">
                Sale
              </NavLink>
              <NavLink onClick={() => setShowMenu(false)} href="/about-us">
                About Us
              </NavLink>
              <NavLink onClick={() => setShowMenu(false)} href="/contact-us">
                Contact Us
              </NavLink>
            </div>
          </nav>
        </Container>
      </header>
    </div>
  );
};

export default Header;
