'use client';

import ShoppingBags from '@/components/icons/ShoppingBags';
import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import StyledLink from '@/components/ui/StyledLink';
import { useEffect, useState } from 'react';

const CheckoutSuccess = () => {
  const [email, setEmail] = useState('');

  useEffect(() => {
    setEmail(localStorage.getItem('email') || '');
    localStorage.removeItem('email');
  }, []);
  return (
    <MainLayout>
      <Container>
        <div className="max-w-lg mx-auto shadow-lg rounded-se-lg text-center p-8 mb-20">
          <div className="text-brand text-center">
            <ShoppingBags width={100} height={100} className="mx-auto" />
          </div>
          <div>
            <h1 className="text-3xl lg:text-6xl uppercase my-4 font-bold">
              Thank You
            </h1>
            <p className="text-lg mt-4">
              We are getting your order ready, you will receive an order
              confirmation email shortly to {email}.
            </p>
            <p className="text-lg mt-4">
              In the mean time explore the latest fashion and get inspired by
              the our luxurious trends. Your payment was successful. Kindly
              check your email address for your receipt.
            </p>
            <div className="mt-8">
              <StyledLink
                linkText="Check out our collection"
                path="/collections"
              />
            </div>
          </div>
        </div>
      </Container>
    </MainLayout>
  );
};
export default CheckoutSuccess;
