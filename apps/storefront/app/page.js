'use client';

import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import PopupBanner from '@/components/toast/PopupBanner';
import StyledLink from '@/components/ui/StyledLink';
import { useAuth } from '@/context/AuthProvider';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const houses = [
  { href: '/collections/Men', src: '/home/men.jpg', label: 'Men' },
  { href: '/collections/Women', src: '/home/women.jpg', label: 'Women' },
  { href: '/collections/Kids', src: '/home/kids.jpg', label: 'Kids' },
  { href: '/collections/African', src: '/home/cloth.jpg', label: 'African print' },
];

const Home = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const brandNewVisit = localStorage.getItem('brandNewVisit');

    if (!user && (brandNewVisit === null || brandNewVisit !== 'false')) {
      const timer = setTimeout(() => {
        setIsModalOpen(true);
        localStorage.setItem('brandNewVisit', 'false');
      }, 30000);

      return () => clearTimeout(timer);
    }
  }, [user]);

  return (
    <MainLayout>
      <section className="relative">
        <Image
          src="/home/hero.jpg"
          width={1600}
          height={900}
          priority
          className="w-full h-[70vh] max-h-[720px] object-cover object-[72%_center]"
          alt="A man and a woman in coordinated Aso Atelier cloth"
        />
        <div className="hidden md:flex absolute inset-y-0 left-0 w-[42%] flex-col justify-center px-12 text-brand-accessible">
          <h1 className="font-abel text-5xl lg:text-6xl leading-none">
            Cloth for the whole house
          </h1>
          <p className="mt-4 max-w-xs text-base leading-relaxed">
            Men, women, and children. Ready to wear, and made to order.
          </p>
          <div className="mt-6">
            <StyledLink linkText="Shop now" path="/collections" />
          </div>
        </div>
      </section>
      <div className="md:hidden px-5 py-8 text-brand-accessible">
        <h1 className="font-abel text-4xl leading-none">
          Cloth for the whole house
        </h1>
        <p className="mt-3 text-base leading-relaxed">
          Men, women, and children. Ready to wear, and made to order.
        </p>
        <div className="mt-5">
          <StyledLink linkText="Shop now" path="/collections" />
        </div>
      </div>
      <Container>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 my-16">
          {houses.map((house) => (
            <Link key={house.href} href={house.href} className="text-center">
              <Image
                src={house.src}
                className="aspect-square w-full object-cover"
                width={480}
                height={480}
                alt={house.label}
              />
              <div className="font-abel text-2xl md:text-3xl mt-3 text-brand-accessible">
                {house.label}
              </div>
            </Link>
          ))}
        </div>
        <Link href="/collections" className="block overflow-hidden mb-16">
          <Image
            src="/home/house.jpg"
            width={1600}
            height={900}
            alt="A man and a woman in matching indigo cloth"
            className="w-full h-[420px] md:h-[520px] object-cover"
          />
          <span className="sr-only">Shop the collections</span>
        </Link>
        <Link
          href="/collections/Matching"
          className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center mb-20"
        >
          <div className="font-abel text-5xl md:text-7xl leading-none text-brand-accessible">
            Matching sets
          </div>
          <Image
            src="/home/family.jpg"
            width={900}
            height={700}
            className="w-full h-[460px] md:h-[560px] object-cover"
            alt="A family in coordinated Aso Atelier cloth"
          />
        </Link>
      </Container>
      <PopupBanner
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        closeOnOverlayClick={false}
      />
    </MainLayout>
  );
};

export default Home;
