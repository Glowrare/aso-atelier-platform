'use client';

import Spinner from '@/components/anim/Spinner';
import ColourCard from '@/components/cards/ColourCard';
import BaseInput from '@/components/form/BaseInput';
import SidebarLayout from '@/components/layout/SidebarLayout';
import BasicModal from '@/components/toast/BasicModal';
import HeadingOne from '@/components/typography/HeadingOne';
import StyledButton from '@/components/ui/StyledButton';
import { useColours } from '@/context/ColoursContext';
import { useState } from 'react';

const ManageColours = () => {
  const { colours, loading: coloursLoading } = useColours();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [docId, setDocId] = useState('');
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState('');
  const [palette, setPalette] = useState('');

  const openModal = (colour) => {
    if (colour) {
      setDocId(colour.id);
      setName(colour.name);
      setPalette(colour.palette);
    }
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setIsModalOpen(false);
    setDocId('');
    setName('');
    setPalette('');
  };

  const updateColour = async (id = '') => {
    try {
      if (isNew) {
        // POST request to create a new color
        const response = await fetch('/api/colours', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: name.trim(),
            palette,
          }),
        });

        const data = await response.json();

        if (response.ok) {
          setIsModalOpen(false);
          alert('Colour created successfully!');
          setDocId('');
          setName('');
          setPalette('');
        } else {
          alert(data.error || 'Failed to create colour.');
        }
      } else {
        const response = await fetch(`/api/colours?id=${id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: name.trim(),
            palette,
          }),
        });

        const data = await response.json();

        if (response.ok) {
          setIsModalOpen(false);
          alert('Colour updated successfully!');
          setDocId('');
          setName('');
          setPalette('');
        } else {
          alert(data.error || 'Failed to update colour.');
        }
      }
    } catch (error) {
      console.error('Error during colour update:', error);
      alert('An unexpected error occurred.');
    }
  };

  return (
    <SidebarLayout>
      <HeadingOne>Manage Colours</HeadingOne>
      <div className="flex gap-4 justify-end mb-8">
        <StyledButton
          btnText="+ Add New"
          clickHandler={() => {
            setIsNew(true);
            openModal();
          }}
        />
      </div>
      {coloursLoading ? (
        <div>
          <Spinner spinnerHeight="h-20" spinnerWidth="h-20" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {colours.map((colour) => (
            <ColourCard
              key={colour.id}
              colour={colour}
              clickHandler={() => {
                setIsNew(false);
                openModal(colour);
              }}
            />
          ))}
        </div>
      )}
      <BasicModal
        isOpen={isModalOpen}
        onClose={closeModal}
        actionHandler={() => updateColour(isNew ? '' : docId)}
        actionLabel={isNew ? 'Add New Colour' : 'Update Colour'}
      >
        <div className="mb-5">
          <h2 className="text-lg font-semibold mb-4">
            {isNew ? 'Add New Colour' : 'Update Colour'}
          </h2>
          <BaseInput
            labelText="Name"
            className="mb-4"
            value={name}
            changeHandler={(e) => setName(e.target.value)}
          />
          <div className="mb-4">
            <label
              className={`block text-base after:ml-0.5 after:text-red-500 after:content-['*']
          `}
            >
              Pick a palette to represent this colour
            </label>
            <input
              type="color"
              value={palette}
              onChange={(e) => setPalette(e.target.value)}
              className={`border-none rounded-lg p-0 h-10 w-20`}
              title="Select your colour"
              required={true}
            />
          </div>
        </div>
      </BasicModal>
    </SidebarLayout>
  );
};
export default ManageColours;
