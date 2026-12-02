'use client';
import Spinner from '@/components/anim/Spinner';
import BaseInput from '@/components/form/BaseInput';
import CollectionHeader from '@/components/typography/CollectionHeader';
import StyledButton from '@/components/ui/StyledButton';
import { useAuth } from '@/context/AuthProvider';
import { useToast } from '@/context/ToastContext';
import { validatePhoneNumber } from '@/lib/helpers/validation/validatePhoneNumber';
import { handleError } from '@/lib/toast/handleError';
import { handleSuccess } from '@/lib/toast/handleSuccess';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';

const ManageInfo = () => {
  const router = useRouter();
  const { showToast } = useToast();
  const { userData, user, reloadUserData } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (Object.keys(formData).includes(name)) {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    setErrors((prevErrors) => ({ ...prevErrors, [name]: false }));
  };

  const validateForm = () => {
    let validationErrors = {};

    // Validate Personal Info
    Object.entries(formData).forEach(([key, value]) => {
      if (!value.trim() && key !== 'phoneNumber') {
        validationErrors[key] = 'This field is required.';
      }
    });

    // Validate Phone Number (only if provided)
    if (formData.phoneNumber && !validatePhoneNumber(formData.phoneNumber)) {
      validationErrors.phoneNumber =
        'Please enter a valid phone number. US/Canada numbers must be 10 digits.';
    }

    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  const updateHandler = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/profile/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${await user.getIdToken()}`,
        },
        body: JSON.stringify({
          userId: user.uid,
          ...formData,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        handleSuccess(showToast, 'Profile successfully updated');
        reloadUserData();
        setTimeout(() => {
          router.push(`/my-account`);
        }, 2000);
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

  useEffect(() => {
    if (userData) {
      setFormData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        email: userData.email || '',
        phoneNumber: userData.phoneNumber || '',
      });
    }
  }, [userData]);
  return (
    <div>
      <CollectionHeader>Manage Profile</CollectionHeader>
      <div className="max-w-screen-sm px-5">
        <form onSubmit={updateHandler}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <BaseInput
              labelText="First Name"
              name="firstName"
              value={formData.firstName}
              placeholder="Enter your First Name"
              changeHandler={handleInputChange}
              errorMessage={errors.firstName}
              hasError={errors.firstName}
            />
            <BaseInput
              labelText="Last Name"
              name="lastName"
              value={formData.lastName}
              placeholder="Enter your Last Name"
              changeHandler={handleInputChange}
              errorMessage={errors.lastName}
              hasError={errors.lastName}
            />
          </div>
          <div className="flex gap-3 flex-wrap items-center mb-6">
            <BaseInput
              type="email"
              labelText="Email Address"
              name="email"
              value={formData.email}
              placeholder="Enter your Email Address"
              changeHandler={() => {}}
              readOnly={true}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2">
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
          </div>
          <div>
            <StyledButton
              isSubmitBtn={true}
              isDisabled={isSubmitting}
              btnText="Update"
            />
          </div>
        </form>
      </div>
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
  );
};
export default ManageInfo;
