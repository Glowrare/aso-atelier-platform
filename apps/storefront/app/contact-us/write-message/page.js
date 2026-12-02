'use client';

import { useState } from 'react';
import BaseInput from '@/components/form/BaseInput';
import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import CollectionHeader from '@/components/typography/CollectionHeader';
import StyledButton from '@/components/ui/StyledButton';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { useToast } from '@/context/ToastContext';
import { handleSuccess } from '@/lib/toast/handleSuccess';
import { handleError } from '@/lib/toast/handleError';
import Spinner from '@/components/anim/Spinner';
import Image from 'next/image';

const WriteMessage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();

  // Handles input changes and clears error when user types
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  // Handles Phone Number input changes
  const handlePhoneNumberChange = (value) => {
    setFormData((prev) => ({ ...prev, phoneNumber: value || '' }));
    setErrors((prev) => ({ ...prev, phoneNumber: '' }));
  };

  // Validation function
  const validateForm = () => {
    let validationErrors = {};

    if (!formData.name.trim()) {
      validationErrors.name = 'Name is required.';
    }

    if (!formData.email.trim()) {
      validationErrors.email = 'Email is required.';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      validationErrors.email = 'Enter a valid email address.';
    }

    if (!formData.message.trim()) {
      validationErrors.message = 'Message cannot be empty.';
    }

    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  // Handle Form Submission
  const submitHandler = async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        handleSuccess(showToast, 'Message sent successfully!');
        setFormData({ name: '', email: '', phoneNumber: '', message: '' });
      } else {
        handleError(
          showToast,
          data.message || 'Something went wrong. Please try again.'
        );
      }
    } catch (error) {
      handleError(showToast, 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <Container classes="mb-20">
        <CollectionHeader className="my-8">Write to us</CollectionHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div>
            <form onSubmit={submitHandler} className="max-w-sm">
              {/* Name Input */}
              <BaseInput
                labelText="Name"
                name="name"
                value={formData.name}
                placeholder="Enter your name"
                changeHandler={handleInputChange}
                className="mb-3"
                hasError={!!errors.name}
                errorMessage={errors.name}
              />

              {/* Email Input */}
              <BaseInput
                labelText="Email"
                type="email"
                name="email"
                value={formData.email}
                placeholder="Enter your email"
                changeHandler={handleInputChange}
                className="mb-3"
                hasError={!!errors.email}
                errorMessage={errors.email}
              />

              {/* Phone Number (Optional) */}
              <div className="mb-3">
                <label className="block text-base">
                  Phone Number (Optional)
                </label>
                <PhoneInput
                  international
                  defaultCountry="CA"
                  value={formData.phoneNumber}
                  onChange={handlePhoneNumberChange}
                  className="border w-full text-xl p-2 py-4 bg-gray-300 border-gray-300"
                />
                {errors.phoneNumber && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.phoneNumber}
                  </p>
                )}
              </div>

              {/* Message Input */}
              <div className="mb-8">
                <label className="block text-base after:ml-0.5 after:text-red-500 after:content-['*']">
                  Your Message
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Write your message here..."
                  className="border bg-gray-300 border-gray-300 p-2 w-full"
                  required={true}
                ></textarea>
                {errors.message && (
                  <p className="text-red-500 text-sm mt-1">{errors.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <StyledButton
                btnText="Send Message"
                isSubmitBtn={true}
                isDisabled={isSubmitting}
              />

              {/* Loading Spinner */}
              {isSubmitting && (
                <div className="min-h-screen flex justify-center items-center fixed inset-0">
                  <Spinner
                    spinnerColor="text-primary"
                    spinnerHeight="h-1/5"
                    spinnerWidth="w-1/5"
                  />
                </div>
              )}
            </form>
          </div>
          <div>
            <Image
              alt="Aso custom"
              src="/home/custom.jpg"
              width={800}
              height={700}
              className="object-cover"
            />
          </div>
        </div>
      </Container>
    </MainLayout>
  );
};

export default WriteMessage;
