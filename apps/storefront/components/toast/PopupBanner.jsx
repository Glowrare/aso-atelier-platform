'use client';

import Image from 'next/image';
import BaseInput from '../form/BaseInput';
import StyledButton from '../ui/StyledButton';
import { useState } from 'react';

const PopupBanner = ({ isOpen, onClose, closeOnOverlayClick = false }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && closeOnOverlayClick) {
      onClose();
    }
  };

  const submitHandler = (e) => {
    e.preventDefault();
    setIsModalOpen(true);
    setFullName('');
    setEmail('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={handleOverlayClick}
    >
      <div className="bg-white rounded-lg relative shadow-lg max-w-2xl w-full max-h-[70vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="text-black hover:text-gray-700 text-5xl absolute p-6 right-0 top-0"
        >
          &times;
        </button>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Image
            src="/category-banner/women-atelier.png"
            width={700}
            height={800}
            className="object-contain h-full"
            alt=""
          />
          <div className="px-6 pt-20">
            <form onSubmit={submitHandler}>
              <div className="font-abel text-2xl text-center mb-5">
                Get 10% OFF on your first order when you sign up below!
              </div>
              <BaseInput
                hideLabel={true}
                labelText="Full Name"
                value={fullName}
                className="mb-3"
                changeHandler={(e) => setFullName(e.target.value)}
              />
              <BaseInput
                hideLabel={true}
                type="email"
                labelText="Email Address"
                value={email}
                className="mb-3"
                changeHandler={(e) => setEmail(e.target.value)}
              />
              <div className="text-center">
                <StyledButton
                  btnText="Get Code"
                  isSubmitBtn={true}
                  isDisabled={fullName.trim() === '' || email.trim() === ''}
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PopupBanner;
