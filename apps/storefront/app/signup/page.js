'use client';

import Spinner from '@/components/anim/Spinner';
import BaseInput from '@/components/form/BaseInput';
import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import CollectionHeader from '@/components/typography/CollectionHeader';
import StyledButton from '@/components/ui/StyledButton';
import StyledLink from '@/components/ui/StyledLink';
import 'react-phone-number-input/style.css';
import PhoneInput from 'react-phone-number-input';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/context/ToastContext';
import { Suspense, useState } from 'react';
import { handleSuccess } from '@/lib/toast/handleSuccess';
import { handleError } from '@/lib/toast/handleError';
import { validatePhoneNumber } from '@/lib/helpers/validation/validatePhoneNumber';
import {
  PASSWORD_SECURITY_CHECK_MESSAGE,
  passwordSecurityCheck,
} from '@/lib/helpers/validation/passwordSecurityCheck ';

const SignUpShell = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/';
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [termsAndConditions, setTermsAndConditions] = useState(false);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prevErrors) => ({ ...prevErrors, [name]: false }));
  };

  // Validate form before submission
  const validateForm = () => {
    let validationErrors = {};

    // Validate required fields
    Object.entries(formData).forEach(([key, value]) => {
      if (!value.trim() && key !== 'phoneNumber') {
        validationErrors[key] = 'This field is required.';
      }
    });

    // Validate Passwords
    if (formData.password !== formData.confirmPassword) {
      validationErrors.confirmPassword = 'Passwords do not match.';
    }

    const { isValid } = passwordSecurityCheck(formData.password);
    if (!isValid) {
      validationErrors.password = PASSWORD_SECURITY_CHECK_MESSAGE;
    }

    // Validate Phone Number (only if provided)
    if (formData.phoneNumber && !validatePhoneNumber(formData.phoneNumber)) {
      validationErrors.phoneNumber =
        'Please enter a valid phone number. US/Canada numbers must be 10 digits.';
    }

    // Validate Terms & Conditions
    if (!termsAndConditions) {
      validationErrors.termsAndConditions =
        'You must agree to the Terms & Conditions.';
    }

    console.log(validationErrors);

    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  // Handle sign-up process
  const handleSignup = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        handleSuccess(
          showToast,
          'Signup successful! Verification email has been sent'
        );
        localStorage.setItem('redirectTo', redirectTo);
        router.push(`/login?redirectTo=${redirectTo}`);
      } else {
        handleError(
          showToast,
          data.message || 'Something went wrong. Please try again.'
        );
        setErrors((prev) => ({
          ...prev,
          form: data.message || 'Something went wrong. Please try again.',
        }));
      }
    } catch (err) {
      handleError(showToast, 'An unexpected error occurred. Please try again.');
      setErrors((prev) => ({ ...prev, form: 'An unexpected error occurred.' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <Container classes="mt-10 mb-20">
        <div className="max-w-screen-sm mx-auto px-5">
          <CollectionHeader className="mb-6">SIGN UP</CollectionHeader>
          <form onSubmit={handleSignup}>
            {/* First & Last Name */}
            <BaseInput
              className="mb-6"
              labelText="First Name"
              name="firstName"
              value={formData.firstName}
              placeholder="Enter your First Name"
              changeHandler={handleInputChange}
              errorMessage={errors.firstName}
              hasError={errors.firstName}
            />
            <BaseInput
              className="mb-6"
              labelText="Last Name"
              name="lastName"
              value={formData.lastName}
              placeholder="Enter your Last Name"
              changeHandler={handleInputChange}
              errorMessage={errors.lastName}
              hasError={errors.lastName}
            />

            {/* Email & Password */}
            <BaseInput
              className="mb-6"
              type="email"
              labelText="Email Address"
              name="email"
              value={formData.email}
              placeholder="Enter your Email Address"
              changeHandler={handleInputChange}
              errorMessage={errors.email}
              hasError={errors.email}
            />

            <BaseInput
              className="mb-6"
              labelText="Password"
              name="password"
              type="password"
              value={formData.password}
              placeholder="Create Password"
              changeHandler={handleInputChange}
              errorMessage={errors.password}
              hasError={errors.password}
            />
            <BaseInput
              className="mb-6"
              labelText="Confirm Password"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              placeholder="Re-enter Password"
              changeHandler={handleInputChange}
              errorMessage={errors.confirmPassword}
              hasError={errors.confirmPassword}
            />

            {/* Phone Number */}
            <div className="mb-6">
              <label className="block uppercase text-base">Phone Number</label>
              <PhoneInput
                international
                defaultCountry="CA"
                value={formData.phoneNumber}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, phoneNumber: value || '' }))
                }
                className="border w-full text-xl p-2 py-4 bg-gray-300 border-gray-300"
              />
              {errors.phoneNumber && formData.phoneNumber && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.phoneNumber}
                </p>
              )}
            </div>

            {/* Terms & Conditions */}
            <div className="mb-6">
              <div className="flex items-start gap-4">
                <input
                  type="checkbox"
                  checked={termsAndConditions}
                  onChange={(e) => setTermsAndConditions(e.target.checked)}
                  required
                  id="terms"
                  className="w-4 h-4 mt-1 shrink-0"
                />
                <label className="text-sm" htmlFor="terms">
                  By checking this box and clicking REGISTER below, you
                  acknowledge that you have read and agree to our ASO ATELIER
                  Terms & Conditions
                </label>
              </div>
              {errors.termsAndConditions && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.termsAndConditions}
                </div>
              )}
            </div>
            <div className="mb-6 flex items-start gap-4">
              <input
                type="checkbox"
                id="newsletter"
                className="w-4 h-4 mt-1 shrink-0"
              />
              <label className="text-sm" htmlFor="newsletter">
                Yes, sign me up! By checking this box, I agree I want to receive
                news, style tips and other promotional materials from and about
                Aso Atelier, including by email, phone, messages and mail to
                the contact information I am submitting. I consent to Aso
                Atelier and its affiliates processing my personal data for these
                purposes. I understand that I can withdraw my consent at any
                time. For more information about our data practices please see
                our privacy notice.
              </label>
            </div>
            {errors.form && (
              <p
                className="text-red-500 text-sm mt-2"
                role="alert"
                aria-live="assertive"
              >
                {errors.form}
              </p>
            )}
            {/* Submit Button */}
            <div className="grid grid-cols-1">
              <StyledButton
                btnText="Sign Up"
                isSubmitBtn={true}
                isDisabled={isSubmitting}
              />
            </div>
          </form>

          {/* Already have an account? */}
          <div className="mt-6">
            <div>Already have an account?</div>
            <div className="grid grid-cols-1">
              <StyledLink linkText="Sign In" path="/login" />
            </div>
          </div>

          {/* Loader */}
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

const SignUp = () => {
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
      <SignUpShell />
    </Suspense>
  );
};

export default SignUp;
