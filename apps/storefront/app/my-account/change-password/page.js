'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthProvider';
import { useToast } from '@/context/ToastContext';
import { handleError } from '@/lib/toast/handleError';
import { handleSuccess } from '@/lib/toast/handleSuccess';
import BaseInput from '@/components/form/BaseInput';
import CollectionHeader from '@/components/typography/CollectionHeader';
import StyledButton from '@/components/ui/StyledButton';
import Spinner from '@/components/anim/Spinner';
import {
  PASSWORD_SECURITY_CHECK_MESSAGE,
  passwordSecurityCheck,
} from '@/lib/helpers/validation/passwordSecurityCheck ';
import {
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth';

const ChangePassword = () => {
  const { showToast } = useToast();
  const { userData, logout, user } = useAuth();
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showCPassword, setShowCPassword] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);

  const validateFields = () => {
    let validationErrors = {};

    if (!currentPassword.trim()) {
      validationErrors.currentPassword = 'Current password is required.';
    }

    const { isValid } = passwordSecurityCheck(newPassword.trim());

    if (!newPassword.trim()) {
      validationErrors.newPassword = 'New password is required.';
    } else if (!isValid) {
      validationErrors.newPassword = PASSWORD_SECURITY_CHECK_MESSAGE;
    }

    if (confirmPassword !== newPassword) {
      validationErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();

    if (!validateFields()) return;

    try {
      setIsSubmitting(true);

      // Step 1: Re-authenticate the user
      const credential = EmailAuthProvider.credential(
        userData.email,
        currentPassword
      );
      await reauthenticateWithCredential(user, credential);

      console.log('User reauthenticated successfully.');

      // Step 2: Update password
      await updatePassword(user, newPassword);

      setIsSubmitting(false);
      handleSuccess(showToast, 'Password changed successfully!');
      handleSuccess(showToast, 'Please log in again with your new password.');
      logout();
      router.replace('/login');
    } catch (error) {
      console.error('Error changing password:', error);
      setIsSubmitting(false);

      switch (error.code) {
        case 'auth/wrong-password':
          handleError(showToast, 'The current password is incorrect.');
          break;
        case 'auth/weak-password':
          handleError(showToast, 'The new password is too weak.');
          break;
        case 'auth/requires-recent-login':
          handleError(
            showToast,
            'This operation requires a recent login. Please log in again.'
          );
          router.replace('/login');
          break;
        default:
          handleError(showToast, 'An unexpected error occurred.');
      }
    }
  };

  return (
    <div>
      <CollectionHeader>Change Password</CollectionHeader>
      <div className="max-w-screen-sm px-5">
        <form onSubmit={handleChangePassword}>
          <div className="mt-3 mb-8 text-base text-orange-700">
            You will be logged out after this process and will be required to
            log back in.
          </div>
          <div className="mb-6">
            <BaseInput
              type={showOldPassword ? 'text' : 'password'}
              labelText="Current Password"
              name="currentPassword"
              value={currentPassword}
              changeHandler={(e) => setCurrentPassword(e.target.value)}
              errorMessage={errors.currentPassword}
              hasError={errors.currentPassword}
            />
            <div className="text-right">
              <button
                type="button"
                className="text-base"
                onClick={() => setShowOldPassword(!showOldPassword)}
              >
                {showOldPassword ? 'Hide Password' : 'Show Password'}
              </button>
            </div>
          </div>
          <div className="mb-6">
            <BaseInput
              type={showPassword ? 'text' : 'password'}
              labelText="New Password"
              name="newPassword"
              value={newPassword}
              changeHandler={(e) => setNewPassword(e.target.value)}
              errorMessage={errors.newPassword}
              hasError={errors.newPassword}
            />
            <div className="text-right">
              <button
                type="button"
                className="text-base"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide Password' : 'Show Password'}
              </button>
            </div>
          </div>
          <div className="mb-6">
            <BaseInput
              type={showCPassword ? 'text' : 'password'}
              labelText="Confirm New Password"
              name="confirmPassword"
              value={confirmPassword}
              changeHandler={(e) => setConfirmPassword(e.target.value)}
              errorMessage={errors.confirmPassword}
              hasError={errors.confirmPassword}
            />
            <div className="text-right">
              <button
                type="button"
                className="text-base"
                onClick={() => setShowCPassword(!showCPassword)}
              >
                {showCPassword ? 'Hide Password' : 'Show Password'}
              </button>
            </div>
          </div>
          <StyledButton
            btnText="Change Password"
            isDisabled={isSubmitting}
            isSubmitBtn
          />
        </form>
        {isSubmitting && (
          <div className="min-h-screen flex justify-center items-center fixed inset-0">
            <Spinner
              spinnerColor="text-brand"
              spinnerHeight="h-1/5"
              spinnerWidth="w-1/5"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ChangePassword;
