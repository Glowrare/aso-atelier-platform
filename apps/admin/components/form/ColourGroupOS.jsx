'use client';

import { useColours } from '@/context/ColoursContext';
import BaseInput from './BaseInput';
import BaseSelect from './BaseSelect';

const ColourGroupOS = ({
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
              price: e.target.value === '' ? '' : Number(e.target.value),
            });
          }}
        />
      </div>
      <div className="grid grid-cols-3 gap-4 mt-4">
        <BaseInput
          labelText="Quantity"
          value={colourGroup.sizes[0]?.count || 0}
          changeHandler={(e) => {
            const value = e.target.value === '' ? '' : Number(e.target.value);

            const newSizes = [{ id: 'os', count: value }];

            updateColourGroup({ ...colourGroup, sizes: newSizes });
          }}
        />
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

export default ColourGroupOS;
