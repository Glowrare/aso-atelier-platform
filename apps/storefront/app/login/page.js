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
import { sendEmailVerification } from 'firebase/auth';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';

const LoginShell = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/';
  const { login, loading, user, logout } = useAuth();
  const { showToast, removeToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const errorToastId = useRef(null);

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
    if (user) {
      if (user.emailVerified) {
        handleSuccess(showToast, 'Login Successful!. Redirecting...');
        router.push(redirectTo);
      } else {
        setError('Please verify your email before logging in.');
        handleErrorAction();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, redirectTo, router]);

  const handleErrorAction = () => {
    errorToastId.current = showToast(
      'Please verify your email before logging in.',
      'error',
      {
        action: () => resendVerification(),
        actionLabel: 'Get new link',
        autoClose: false,
      }
    );
  };

  const resendVerification = async () => {
    try {
      await sendEmailVerification(user);
      handleSuccess(showToast, 'Verification mail resent! Check inbox/junk');
      logout();

      if (errorToastId.current) {
        removeToast(errorToastId.current);
        errorToastId.current = null;
      }
    } catch (err) {
      handleError(showToast, 'Failed to resend verification email.');
    }
  };

  return (
    <Container classes="mt-10 mb-20">
        <div className="max-w-screen-sm mx-auto px-5">
          <CollectionHeader className="mb-4">Login</CollectionHeader>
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
            <Link href="/reset-password">Forgot Password?</Link>
            <div className="grid grid-cols-1">
              <StyledButton
                btnText="Sign In"
                isSubmitBtn={true}
                isDisabled={loading}
              />
            </div>
          </form>
          <div className="mt-14">
            <div>Don’t have an account?</div>
            <div className="grid grid-cols-1">
              <StyledLink linkText="Sign up" path="/signup" />
            </div>
          </div>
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
  );
};

const Login = () => {
  return (
    <MainLayout>
      <Suspense
        fallback={
          <div className="flex min-h-[40vh] items-center justify-center">
            <Spinner
              spinnerColor="text-primary"
              spinnerHeight="h-20"
              spinnerWidth="w-20"
            />
          </div>
        }
      >
        <LoginShell />
      </Suspense>
    </MainLayout>
  );
};

export default Login;
