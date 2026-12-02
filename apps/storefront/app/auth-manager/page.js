'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { auth } from '@/lib/firebase/firebase';
import {
  applyActionCode,
  confirmPasswordReset,
  verifyPasswordResetCode,
} from 'firebase/auth';
import Container from '@/components/layout/Container';
import Link from 'next/link';
import Spinner from '@/components/anim/Spinner';
import CollectionHeader from '@/components/typography/CollectionHeader';
import StyledButton from '@/components/ui/StyledButton';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthProvider';
import MainLayout from '@/components/layout/MainLayout';
import BaseInput from '@/components/form/BaseInput';
import { Suspense } from 'react';

const AuthManagerShell = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const actionMode = searchParams.get('mode') || '';
  const actionCode = searchParams.get('oobCode') || '';
  const { initiatePasswordReset } = useAuth();

  const { showToast, removeToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState('Verifying...');

  const errorToastId = useRef(null);

  const handleSuccess = (message) => {
    showToast(message, 'success', {
      autoClose: true,
    });
  };

  const handleError = (error) => {
    showToast(error, 'error', {
      autoClose: true,
    });
  };

  const handleErrorAction = (error, actionLabel, actionFxn) => {
    errorToastId.current = showToast(error, 'error', {
      action: () => actionFxn,
      actionLabel: actionLabel,
      autoClose: false,
    });
  };

  const reinitiatePasswordReset = async () => {
    await initiatePasswordReset(email);
    handleSuccess('Password reset link resent! Check inbox/junk');
    router.replace('/login');
    if (errorToastId.current) {
      removeToast(errorToastId.current);
      errorToastId.current = null;
    }
  };

  const handlePasswordReset = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await confirmPasswordReset(auth, actionCode, password);

      handleSuccess(
        'Password reset successful! You can now log in with your new password.'
      );
      router.replace('/login');
    } catch (err) {
      setError(err.message || 'Failed to reset password. Please try again.');
      handleErrorAction(
        'Something went wrong. Try again',
        'Get New Link',
        reinitiatePasswordReset
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleAction = async () => {
      setLoading(true);
      try {
        switch (actionMode) {
          case 'resetPassword':
            try {
              const email = await verifyPasswordResetCode(auth, actionCode);
              setEmail(email);
            } catch (err) {
              setError(
                err.message ||
                  'Invalid or expired reset code. Please request a new one.'
              );
              handleErrorAction(
                'Something went wrong. Try again',
                'Get New Link',
                reinitiatePasswordReset
              );
            }
            break;
          case 'verifyEmail':
            try {
              await applyActionCode(auth, actionCode);
              setVerificationStatus(
                'Email verified successfully! Please login'
              );
              handleSuccess('Email verified successfully! Please login');

              const redirectTo = localStorage.getItem('redirectTo') || '';
              localStorage.removeItem('redirectTo');
              setTimeout(() => {
                router.replace(
                  redirectTo
                    ? `/login?redirectTo=${encodeURIComponent(redirectTo)}`
                    : '/login'
                );
              }, 2000);
            } catch (err) {
              setError(
                err.message ||
                  'Invalid or expired verification code. Please try again.'
              );
              handleError('Something went wrong. Please try again');
              router.replace('/login');
            }
            break;
          default:
            handleError('Invalid action mode. Redirecting...');
            router.replace('/login');
        }
      } catch (err) {
        setError(
          err.message || 'Invalid or expired action code. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    handleAction();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionMode, actionCode, router]);

  if (actionMode === '') {
    router.replace('/');
    return null;
  }

  return (
    <MainLayout>
      {loading && (
        <div className="min-h-screen flex justify-center items-center fixed inset-0">
          <Spinner
            spinnerColor="text-primary"
            spinnerHeight="h-1/5"
            spinnerWidth="w-1/5"
          />
        </div>
      )}

      {!loading && actionMode === 'resetPassword' && (
        <Container classes="my-8">
          <CollectionHeader>Reset your password</CollectionHeader>
          <div className="text-primary text-xl mb-3">Choose a new password</div>
          <div className="mb-8">Enter a new password</div>
          <form onSubmit={handlePasswordReset}>
            <div className="mb-8">
              <BaseInput
                labelText="Email Address"
                type="email"
                value={email}
                changeHandler={(e) => setEmail(e.target.value)}
                readOnly={true}
              />
            </div>
            <div className="mb-8">
              <BaseInput
                labelText="New Password"
                type="password"
                value={password}
                changeHandler={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && (
              <div>
                <Link href="/reset-password" className="text-xl">
                  Get a new reset password link
                </Link>
              </div>
            )}
            <div className="*:w-full">
              <StyledButton btnText="Submit" isSubmitBtn={true} />
            </div>
          </form>
          {/* {loading && (
            <div className="min-h-screen flex justify-center items-center max-w-screen-lg mx-auto fixed inset-0">
              <Spinner
                spinnerColor="text-primary"
                spinnerHeight="h-1/5"
                spinnerWidth="w-1/5"
              />
            </div>
          )} */}
        </Container>
      )}
      {!loading && actionMode === 'verifyEmail' && (
        <Container className="my-8">
          <CollectionHeader>Email Verification</CollectionHeader>
          <p className="text-2xl">{verificationStatus}</p>
          {error && <p style={{ color: 'red' }}>{error}</p>}
        </Container>
      )}
    </MainLayout>
  );
};

const AuthManager = () => {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex justify-center items-center fixed inset-0">
          <Spinner
            spinnerColor="text-primary"
            spinnerHeight="h-1/5"
            spinnerWidth="w-1/5"
          />
        </div>
      }
    >
      <AuthManagerShell />
    </Suspense>
  );
};

export default AuthManager;
