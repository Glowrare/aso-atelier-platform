'use client';

import { useColours } from '@/context/ColoursContext';
import BaseInput from './BaseInput';
import BaseSelect from './BaseSelect';
import { KIDS_SIZES_LABEL, SIZES, SIZES_LABEL } from '@/lib/static/sizing';

const ColourGroup = ({
  isKids,
  setColours,
  colours,
  colourGroup,
  removeColourGroup,
}) => {
  const { colours: loadedColours } = useColours();

  const updateColourGroup = (updatedGroup) => {
    setColours((prevColours) =>
      prevColours.map((group) =>
        group.id === updatedGroup.id ? updatedGroup : group
      )
    );
  };

  const selectedColourName =
    loadedColours.find((colour) => colour.id === colourGroup.colour)?.name ||
    'Select a Colour';

  return (
    <div className="border border-gray-400 rounded p-4 mb-4">
      <div className="grid grid-col-2 gap-4">
        <BaseSelect
          labelText={`Colour: ${selectedColourName}`}
          value={colourGroup.colour}
          changeHandler={(e) => {
            const selectedColour = e.target.value;

            // Prevent duplicate colours
            if (
              colours.some(
                (c) => c.id !== colourGroup.id && c.colour === selectedColour
              )
            ) {
              alert('This colour is already selected!');
              return;
            }

            updateColourGroup({ ...colourGroup, colour: selectedColour });
          }}
        >
          <option value="">Select a Colour</option>
          {loadedColours.map((colour) => (
            <option key={colour.id} value={colour.id}>
              {colour.name}
            </option>
          ))}
        </BaseSelect>
        <BaseInput
          labelText="Price"
          value={colourGroup.price}
          changeHandler={(e) => {
            updateColourGroup({
              ...colourGroup,
              price: parseFloat(e.target.value) || 0,
            });
          }}
        />
      </div>
      <div className="grid grid-cols-3 gap-4 mt-4">
        {SIZES.map((size) => (
          <BaseInput
            key={size}
            labelText={`Qty(${
              isKids ? KIDS_SIZES_LABEL[size].label : SIZES_LABEL[size].label
            })`}
            value={colourGroup.sizes?.find((s) => s.id === size)?.count || 0}
            changeHandler={(e) => {
              const value =
                e.target.value === '' ? '' : parseInt(e.target.value) || 0;

              const newSizes = colourGroup.sizes.some((s) => s.id === size)
                ? colourGroup.sizes.map((s) =>
                    s.id === size ? { ...s, count: value } : s
                  )
                : [...colourGroup.sizes, { id: size, count: value }]; // Add new size if missing

              updateColourGroup({ ...colourGroup, sizes: newSizes });
            }}
          />
        ))}
      </div>
      <button
        type="button"
        className="mt-4 bg-red-500 text-white py-2 px-4 rounded"
        onClick={removeColourGroup}
      >
        Remove Colour Group
      </button>
    </div>
  );
};

export default ColourGroup;
