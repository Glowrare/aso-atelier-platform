'use client';

import Image from 'next/image';
import FooterLink from '../ui/FooterLink';
import Container from './Container';
import StyledButton from '../ui/StyledButton';
import AsoLogo from '../ui/AsoLogo';
import Link from 'next/link';

const columns = [
  {
    title: 'Help',
    links: [
      ['Returns', '#'],
      ['Help Center', '/contact-us'],
      ['Track Order', '#'],
      ['Shipping Info', '#'],
    ],
  },
  {
    title: 'House',
    links: [
      ['About Us', '/about-us'],
      ['Contact Us', '/contact-us'],
      ['Privacy Policy', '#'],
      ['Terms of Service', '#'],
    ],
  },
  {
    title: 'Visit',
    links: [
      ['Size Guide', '#'],
      ['Find my size', 'https://fitanalytics.com/fit-finder'],
      ['e-Gift Cards', '#'],
    ],
  },
];

const Footer = () => {
  return (
    <footer className="bg-brand-accessible text-white font-normal">
      <Container classes="py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-3">
              <div className="text-brand text-sm tracking-wide">{column.title}</div>
              {column.links.map(([label, href]) =>
                href.startsWith('http') ? (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-brand"
                  >
                    {label}
                  </a>
                ) : (
                  <FooterLink key={label} href={href}>
                    {label}
                  </FooterLink>
                )
              )}
            </div>
          ))}
          <div>
            <div className="text-brand text-sm tracking-wide">Notes</div>
            <p className="mt-3 text-sm leading-relaxed">
              Sign up for new cloth and made-to-order openings.
            </p>
            <div className="flex gap-3 items-center mt-4">
              <input
                type="email"
                placeholder="Email"
                className="bg-transparent border border-white/40 rounded-full px-4 py-2 text-sm placeholder:text-white/60 w-full"
              />
              <StyledButton
                clickHandler={() => console.log('submitted')}
                btnText="Join"
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-white/80">
              By signing up, you agree to Aso Atelier’s Terms of Service and
              Privacy Policy.
            </p>
          </div>
        </div>
        <div className="flex justify-between items-center mt-12 gap-8 flex-col md:flex-row border-t border-white/20 pt-8">
          <AsoLogo lightMode={true} />
          <div className="flex gap-4">
            {[
              ['/icons/boxicons/instagram.svg', 'Instagram'],
              ['/icons/boxicons/facebook.svg', 'Facebook'],
              ['/icons/boxicons/twitter.svg', 'Twitter'],
              ['/icons/boxicons/youtube.svg', 'YouTube'],
            ].map(([src, alt]) => (
              <Link key={alt} href="#" aria-label={alt}>
                <Image src={src} width={28} height={28} alt="" />
              </Link>
            ))}
          </div>
        </div>
        <p className="text-sm text-white/70 mt-6">
          &copy; 2026, Aso Atelier. All Rights Reserved
        </p>
      </Container>
    </footer>
  );
};

export default Footer;
