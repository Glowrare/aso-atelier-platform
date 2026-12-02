'use client';

import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import StyledButton from '../ui/StyledButton';
import { handleError } from '@/lib/toast/handleError';
import { useToast } from '@/context/ToastContext';

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
);

const PaymentElementForm = ({
  onPaymentSuccess,
  shippingDetails,
  setShippingErrors,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [errorMessage, setErrorMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    if (!stripe || !elements) {
      return;
    }

    // Validate shipping details
    const errors = {};
    if (!shippingDetails.firstName) errors.firstName = true;
    if (!shippingDetails.lastName) errors.lastName = true;
    if (!shippingDetails.address) errors.address = true;
    if (!shippingDetails.city) errors.city = true;
    if (!shippingDetails.state) errors.state = true;
    if (!shippingDetails.zip) errors.zip = true;
    if (!shippingDetails.country) errors.country = true;

    if (Object.keys(errors).length > 0) {
      setShippingErrors(errors);
      handleError(showToast, 'Please provide all shipping details.');
      setErrorMessage('Please provide all shipping details.');
      setLoading(false);
      return;
    }

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        payment_method_data: {
          billing_details: {
            name: 'Jane Doe', // Optionally capture billing details here
          },
        },
      },
      redirect: 'if_required',
    });

    if (error) {
      if (error.code === 'payment_intent_unexpected_state') {
        console.log('Payment failed:', error.payment_intent);
        onPaymentSuccess(error.payment_intent);
        setErrorMessage('');
      } else {
        setErrorMessage(error.message);
        handleError(showToast, error.message);
      }
    } else {
      onPaymentSuccess(paymentIntent);
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      {errorMessage && (
        <div className="text-sm" style={{ color: 'red' }}>
          {errorMessage}
        </div>
      )}
      <PaymentElement />
      <div className="my-8">
        <StyledButton
          isSubmitBtn={true}
          isDisabled={!stripe || loading}
          btnText={loading ? 'Processing...' : 'Make Payment'}
        />
      </div>
    </form>
  );
};

export default function StripeCheckout({
  amount,
  onPaymentSuccess,
  shippingDetails,
  setShippingErrors,
}) {
  const [clientSecret, setClientSecret] = useState('');

  useEffect(() => {
    const fetchClientSecret = async () => {
      const res = await fetch('/api/stripe/payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: parseInt(amount) }),
      });

      const { clientSecret } = await res.json();
      setClientSecret(clientSecret);
    };

    fetchClientSecret();
  }, [amount]);

  const appearance = {
    theme: 'stripe',
    variables: {
      colorPrimary: '#0570de',
      colorBackground: '#f6f9fc',
      colorText: '#30313d',
      fontFamily: 'Ideal Sans, system-ui, sans-serif',
    },
  };

  const options = {
    clientSecret,
    appearance,
  };

  return (
    <div>
      {clientSecret ? (
        <Elements stripe={stripePromise} options={options}>
          <PaymentElementForm
            onPaymentSuccess={onPaymentSuccess}
            shippingDetails={shippingDetails}
            setShippingErrors={setShippingErrors}
          />
        </Elements>
      ) : (
        <p>Loading payment form...</p>
      )}
    </div>
  );
}
