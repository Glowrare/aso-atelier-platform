'use client';

import Spinner from '@/components/anim/Spinner';
import MainLayout from '@/components/layout/MainLayout';
import Container from '@/components/layout/Container';
import CollectionHeader from '@/components/typography/CollectionHeader';
import StyledButton from '@/components/ui/StyledButton';
import { useAuth } from '@/context/AuthProvider';
import { useToast } from '@/context/ToastContext';
import { handleSuccess } from '@/lib/toast/handleSuccess';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import BaseInput from '@/components/form/BaseInput';

const ResetPassword = () => {
  const router = useRouter();
  const { initiatePasswordReset, user } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePasswordReset = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      await initiatePasswordReset(email);
      setMessage(
        'Password reset email has been sent. Please check your inbox.'
      );
      handleSuccess(
        showToast,
        'Password reset email has been sent. Please check your inbox.'
      );
      router.push('/login');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    }
  };

  useEffect(() => {
    if (user) {
      router.push('/my-account');
    }
  }, [user, router]);

  if (user || loading)
    return (
      <div className="min-h-screen flex justify-center items-center max-w-screen-lg mx-auto fixed inset-0">
        <Spinner
          spinnerColor="text-primary"
          spinnerHeight="h-1/5"
          spinnerWidth="w-1/5"
        />
      </div>
    );

  return (
    <MainLayout>
      <Container classes="my-8">
        <div className="max-w-screen-sm mx-auto px-5">
          <CollectionHeader>Forgot your password?</CollectionHeader>
          <div className="mb-8 text-base">
            Enter your registered Email Address on our records and will send you
            information on how to reset your password
          </div>
          <form onSubmit={handlePasswordReset}>
            <div className="mb-8">
              <BaseInput
                labelText="Email Address"
                value={email}
                changeHandler={(e) => setEmail(e.target.value)}
                type="email"
              />
            </div>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {message && <p style={{ color: 'green' }}>{message}</p>}
            <div className="*:w-full">
              <StyledButton btnText="Request reset link" isSubmitBtn={true} />
            </div>
          </form>
          {loading && (
            <div className="min-h-screen flex justify-center items-center max-w-screen-lg mx-auto fixed inset-0">
              <Spinner
                spinnerColor="text-primary"
                spinnerHeight="h-1/5"
                spinnerWidth="w-1/5"
              />
            </div>
          )}
        </div>
      </Container>
    </MainLayout>
  );
};

export default ResetPassword;
