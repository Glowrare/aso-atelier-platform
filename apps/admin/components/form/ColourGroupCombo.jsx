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
import { useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const emptyStock = () => SIZES.map((id) => ({ id, count: 0 }));

export default function ColourGroupCombo({ setColours, colours, comboType }) {
  const { colours: loadedColours } = useColours();
  const groups = COMBO_TYPES[comboType];
  useEffect(() => {
    if (!groups) return;
    setColours((previous) => {
      if (!previous.length) {
        return [
          {
            id: uuidv4(),
            colour: loadedColours[0]?.id || '',
            price: 0,
            sizes: Object.fromEntries(
              groups.map((group) => [group, emptyStock()])
            ),
          },
        ];
      }
      if (
        previous.every(
          (item) =>
            !Array.isArray(item.sizes) &&
            Object.keys(item.sizes).length === groups.length &&
            groups.every((group) => Array.isArray(item.sizes[group]))
        )
      )
        return previous;
      return previous.map((item) => ({
        ...item,
        sizes: Object.fromEntries(
          groups.map((group) => [
            group,
            Array.isArray(item.sizes?.[group])
              ? item.sizes[group]
              : emptyStock(),
          ])
        ),
      }));
    });
  }, [groups, loadedColours, setColours]);
  if (!groups) return null;
  const update = (id, changes) =>
    setColours((previous) =>
      previous.map((item) => (item.id === id ? { ...item, ...changes } : item))
    );
  return (
    <div>
      {colours.map((item) => (
        <div key={item.id} className="border border-gray-400 rounded p-4 mb-4">
          <BaseSelect
            labelText="Colour"
            value={item.colour}
            changeHandler={(event) =>
              update(item.id, { colour: event.target.value })
            }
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
            value={item.price}
            changeHandler={(event) =>
              update(item.id, {
                price:
                  event.target.value === '' ? '' : Number(event.target.value),
              })
            }
          />
          {groups.map((group) => (
            <div
              key={group}
              className="border border-gray-300 rounded-lg p-2 my-2"
            >
              <div>{group} Sizes</div>
              <div className="grid grid-cols-3 gap-4 mt-4">
                {SIZES.map((size) => (
                  <BaseInput
                    key={size}
                    labelText={`Qty(${group === 'Kids' ? KIDS_SIZES_LABEL[size].label : group === 'Bottom' ? BOTTOM_SIZES_LABEL[size].label : SIZES_LABEL[size].label})`}
                    value={
                      item.sizes[group]?.find((stock) => stock.id === size)
                        ?.count ?? 0
                    }
                    changeHandler={(event) =>
                      update(item.id, {
                        sizes: {
                          ...item.sizes,
                          [group]: SIZES.map((id) => ({
                            id,
                            count:
                              id === size
                                ? event.target.value === ''
                                  ? ''
                                  : Number(event.target.value)
                                : (item.sizes[group]?.find(
                                    (stock) => stock.id === id
                                  )?.count ?? 0),
                          })),
                        },
                      })
                    }
                  />
                ))}
              </div>
            </div>
          ))}
          {colours.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setColours((previous) =>
                  previous.filter((other) => other.id !== item.id)
                )
              }
            >
              Remove Colour Group
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          setColours((previous) => [
            ...previous,
            {
              id: uuidv4(),
              colour: '',
              price: 0,
              sizes: Object.fromEntries(
                groups.map((group) => [group, emptyStock()])
              ),
            },
          ])
        }
      >
        + Add New Colour
      </button>
    </div>
  );
}
