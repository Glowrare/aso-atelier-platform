'use client';

import OrderCard from '@/components/cards/OrderCard';
import BaseInput from '@/components/form/BaseInput';
import CountrySelect from '@/components/form/CountrySelect';
import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import StripeCheckout from '@/components/payment/StripeCheckout';
import CollectionHeader from '@/components/typography/CollectionHeader';
import { useAuth } from '@/context/AuthProvider';
import { useCart } from '@/context/CartContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const Checkout = () => {
  const router = useRouter();
  const { cart, emptyCart } = useCart();
  const { user } = useAuth();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true); // Ensures the component is hydrated
  }, []);

  const [shippingDetails, setShippingDetails] = useState(/** @type {ShippingDetails} */ ({
    firstName: '',
    lastName: '',
    address: '',
    aptSuite: '',
    city: '',
    state: '',
    zip: '',
    country: '',
    email: '',
  }));
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [shippingErrors, setShippingErrors] = useState({});

  const completeCheckout = async (paymentIntent) => {
    setLoading(true);
    setErrorMessage(null);

    /** @type {CheckoutRequest} */
    const orderDetails = {
      ...cart,
      paymentDetails: {
        paymentMethod: 'card',
        paymentStatus: 'COMPLETED',
        paymentIntentId: paymentIntent.id,
        paymentAmount: paymentIntent.amount,
      },
      shippingDetails,
      userId: user ? user.uid : null,
    };
    localStorage.setItem('email', shippingDetails.email);
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderDetails),
    });
    if (response.ok) {
      emptyCart();
      router.push('/checkout/success');
    } else {
      const payload = await response.json();
      setErrorMessage(payload.message);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingDetails((prevDetails) => ({
      ...prevDetails,
      [name]: value,
    }));
    setShippingErrors((prevErrors) => ({
      ...prevErrors,
      [name]: false,
    }));
  };

  useEffect(() => {
    if (cart.orderItems.length === 0) {
      router.replace('/cart');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <MainLayout>
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="order-2 md:order-1">
            <div>
              {!user && (
                <div className="flex gap-4 flex-wrap justify-end">
                  <Link
                    className="uppercase text-base font-bold hover:underline"
                    href="/login?redirectTo=/checkout"
                  >
                    Login
                  </Link>
                  <Link
                    className="uppercase text-base font-bold hover:underline"
                    href="/signup?redirectTo=/checkout"
                  >
                    Signup
                  </Link>
                </div>
              )}
              <CollectionHeader>Shipping</CollectionHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <BaseInput
                  labelText="First Name"
                  type="text"
                  placeholder="First Name"
                  name="firstName"
                  value={shippingDetails.firstName}
                  changeHandler={handleInputChange}
                  hasError={shippingErrors.firstName}
                />
                <BaseInput
                  labelText="Last Name"
                  type="text"
                  placeholder="Last Name"
                  name="lastName"
                  value={shippingDetails.lastName}
                  changeHandler={handleInputChange}
                  hasError={shippingErrors.lastName}
                />
              </div>
              <BaseInput
                labelText="Email"
                type="email"
                placeholder="Email"
                name="email"
                value={shippingDetails.email}
                changeHandler={handleInputChange}
                className="mb-4"
                hasError={shippingErrors.email}
              />
              <BaseInput
                labelText="Address"
                type="text"
                placeholder="Address"
                name="address"
                value={shippingDetails.address}
                changeHandler={handleInputChange}
                className="mb-4"
                hasError={shippingErrors.address}
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <BaseInput
                  labelText="Apt/Suite"
                  type="text"
                  placeholder="Apt/Suite"
                  name="aptSuite"
                  value={shippingDetails.aptSuite}
                  changeHandler={handleInputChange}
                  className="mb-4"
                  isRequired={false}
                />
                <BaseInput
                  labelText="City"
                  type="text"
                  placeholder="City"
                  name="city"
                  value={shippingDetails.city}
                  changeHandler={handleInputChange}
                  hasError={shippingErrors.city}
                />
                <BaseInput
                  labelText="State"
                  type="text"
                  placeholder="State"
                  name="state"
                  value={shippingDetails.state}
                  changeHandler={handleInputChange}
                  hasError={shippingErrors.state}
                />
                <BaseInput
                  labelText="Postal Code"
                  type="text"
                  placeholder="Zip"
                  name="zip"
                  value={shippingDetails.zip}
                  changeHandler={handleInputChange}
                  hasError={shippingErrors.zip}
                />
                <CountrySelect
                  labelText="Country"
                  type="text"
                  placeholder="Country"
                  name="country"
                  value={shippingDetails.country}
                  changeHandler={handleInputChange}
                  className="mb-4"
                  hasError={shippingErrors.country}
                />
              </div>
            </div>
            <div>
              <CollectionHeader>Payment Method</CollectionHeader>
              <StripeCheckout
                amount={cart.total}
                onPaymentSuccess={completeCheckout}
                shippingDetails={shippingDetails}
                setShippingErrors={setShippingErrors}
              />
            </div>
          </div>
          <div className="order-1 md:order-2">
            <CollectionHeader className="mb-4">Cart Summary</CollectionHeader>
            {isHydrated ? (
              <div>
                {cart.orderItems.map((item, idx) => (
                  <OrderCard
                    key={`${item.id}-${item.selectedColour}-${item.size}-${idx}`}
                    orderItem={item}
                  />
                ))}
              </div>
            ) : (
              ''
            )}
            <div className="">
              <div className="grid grid-cols-2">
                <span>Subtotal: </span>
                <span className="text-right">${cart.subTotal?.toFixed(2)}</span>
              </div>
              <div className="grid grid-cols-2">
                <span>Delivery Fee: </span>
                <span className="text-right">
                  ${cart.shippingCost?.toFixed(2)}
                </span>
              </div>
              <div className="grid grid-cols-2">
                <span>Tax: </span>
                <span className="text-right">${cart.tax?.toFixed(2)}</span>
              </div>
              <div className="grid grid-cols-2 mt-8 uppercase text-xl font-semibold">
                <span>Total: </span>
                <span className="text-right">${cart.total?.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </MainLayout>
  );
};
export default Checkout;
