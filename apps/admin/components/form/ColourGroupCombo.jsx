'use client';

import { useColours } from '@/context/ColoursContext';
import BaseInput from './BaseInput';
import BaseSelect from './BaseSelect';
import {
  BOTTOM_SIZES_LABEL,
  KIDS_SIZES_LABEL,
  SIZES,
  SIZES_LABEL,
} from '@/lib/static/sizing';
import { COMBO_TYPES } from '@/lib/static/categories';
import { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

const ColourGroupCombo = ({
  setColours,
  comboType,
  preloadedColours = null,
  isNew = true,
}) => {
  const { colours: loadedColours } = useColours();
  const [colourGroup, setColourGroup] = useState(null);

  useEffect(() => {
    if (isNew || !preloadedColours) {
      setColourGroup({
        id: uuidv4(),
        colour: loadedColours[0].id,
        price: 0,
        sizes: {
          [COMBO_TYPES[comboType][0]]: SIZES.map((size) => ({
            count: 0,
            id: size,
          })),
          [COMBO_TYPES[comboType][1]]: SIZES.map((size) => ({
            count: 0,
            id: size,
          })),
        },
      });
    } else {
      setColourGroup(preloadedColours);
    }
  }, [comboType, isNew, loadedColours, preloadedColours]);

  useEffect(() => {
    if (colourGroup) {
      setColours((prevColours) => {
        const index = prevColours.findIndex(
          (group) => group.id === colourGroup.id
        );
        if (index !== -1) {
          const updatedColours = [...prevColours];
          updatedColours[index] = colourGroup;
          return updatedColours;
        } else {
          return [colourGroup];
        }
      });
    }
  }, [colourGroup, setColours]);

  if (!colourGroup) return null; // Prevent rendering before state is initialized

  return (
    <div className="border border-gray-400 rounded p-4 mb-4">
      <div className="grid grid-col-2 gap-4">
        <BaseSelect
          labelText="Colour"
          value={colourGroup.colour}
          changeHandler={(e) => {
            setColourGroup({ ...colourGroup, colour: e.target.value });
          }}
        >
          {loadedColours.map((colour) => (
            <option key={colour.id} value={colour.id}>
              {colour.name}
            </option>
          ))}
        </BaseSelect>
        <BaseInput
          labelText="Price"
          value={colourGroup.price || ''}
          changeHandler={(e) => {
            setColourGroup({
              ...colourGroup,
              price: parseFloat(e.target.value) || 0,
            });
          }}
        />
      </div>
      {COMBO_TYPES[comboType].map((type) => (
        <div key={type} className="border border-gray-300 rounded-lg p-2 my-2">
          <div>{type} Sizes</div>

          <div className="grid grid-cols-3 gap-4 mt-4">
            {SIZES.map((size) => (
              <BaseInput
                key={size}
                labelText={`Qty(${
                  type === 'Kids'
                    ? KIDS_SIZES_LABEL[size].label
                    : type === 'Bottom'
                    ? BOTTOM_SIZES_LABEL[size].label
                    : SIZES_LABEL[size].label
                })`}
                value={
                  colourGroup.sizes[type]?.find((s) => s.id === size)?.count ||
                  0
                }
                changeHandler={(e) => {
                  const value =
                    e.target.value === '' ? '' : parseInt(e.target.value) || 0;

                  const newSizes = colourGroup.sizes[type].map((s) =>
                    s.id === size ? { ...s, count: value } : s
                  );

                  setColourGroup({
                    ...colourGroup,
                    sizes: {
                      ...colourGroup.sizes,
                      [type]: newSizes,
                    },
                  });
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ColourGroupCombo;
