'use client';

import Spinner from '@/components/anim/Spinner';
import BaseInput from '@/components/form/BaseInput';
import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import CollectionHeader from '@/components/typography/CollectionHeader';
import StyledButton from '@/components/ui/StyledButton';
import StyledLink from '@/components/ui/StyledLink';
import { useAuth } from '@/context/AuthProvider';
import { useToast } from '@/context/ToastContext';
import { handleError } from '@/lib/toast/handleError';
import { handleSuccess } from '@/lib/toast/handleSuccess';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const Login = () => {
  const router = useRouter();
  const { login, loading, user, userData, logout } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignin = async (event) => {
    event.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      setIsSubmitting(false);
    } catch (err) {
      setIsSubmitting(false);
      handleError(
        showToast,
        err.message || 'Something went wrong. Please try again.'
      );
    }
  };

  useEffect(() => {
    if (user && userData?.isAdmin) {
      handleSuccess(showToast, 'Login Successful!. Redirecting...');
      router.push('/');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, router, showToast, userData]);

  return (
    <MainLayout>
      <Container classes="mt-10 mb-20">
        <div className="max-w-screen-sm mx-auto px-5">
          <CollectionHeader>Admin Login</CollectionHeader>
          <form onSubmit={handleSignin}>
            <BaseInput
              className="mb-6"
              labelText="Email Address"
              value={email}
              placeholder="Enter your Email Address"
              changeHandler={(e) => setEmail(e.target.value)}
              isRequired={true}
            />
            <BaseInput
              className="mb-6"
              labelText="Password"
              type="password"
              value={password}
              placeholder="Enter your Password"
              changeHandler={(e) => setPassword(e.target.value)}
              isRequired={true}
            />
            {error && (
              <p
                className="text-red-500 text-sm mt-2"
                role="alert"
                aria-live="assertive"
              >
                {error}
              </p>
            )}
            <div className="grid grid-cols-1">
              <StyledButton
                btnText="Sign In"
                isSubmitBtn={true}
                isDisabled={loading}
              />
            </div>
          </form>
          {isSubmitting && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <Spinner
                spinnerColor="text-primary"
                spinnerHeight="h-20"
                spinnerWidth="w-20"
              />
            </div>
          )}
        </div>
      </Container>
    </MainLayout>
  );
};

export default Login;
