'use client';

import { useColours } from '@/context/ColoursContext';
import { getColourDetailsById } from '@/lib/helpers/getColourDetailsById';
import shopImage from '@/lib/helpers/shopImage';
import { KIDS_SIZES_LABEL, SIZES_LABEL } from '@/lib/static/sizing';
import Image from 'next/image';

const calculateTotal = (qty, price) => {
  return (qty * price).toFixed(2);
};

const CartCard = ({ cartItem }) => {
  const { colours } = useColours();

  return (
    <div className="flex gap-4 justify-between text-sm">
      <div className="flex gap-4">
        <div className="relative shrink-0">
          <Image
            width={100}
            height={100}
            className="object-cover h-20 w-20"
            src={shopImage(cartItem.image)}
            alt={cartItem.name}
          />
          <div
            className="absolute inline-flex h-8 w-8 rounded-full text-white font-bold
           text-sm bg-gray-700 items-center justify-center -top-2 -right-2"
          >
            {cartItem.qty}
          </div>
        </div>
        <div>
          <div className="mb-1">
            <div>{cartItem.name}</div>
          </div>
          <div className="mb-1 text-sm">
            {!cartItem.isCombo && (
              <div>
                {getColourDetailsById(colours, cartItem.selectedColour)?.name ||
                  'NA'}
              </div>
            )}
            {cartItem.isCombo ? (
              <>
                {Object.keys(cartItem.size).map((group) => (
                  <div key={group}>
                    {group}:{' '}
                    {group === 'Kids'
                      ? KIDS_SIZES_LABEL[cartItem.size[group]].label
                      : SIZES_LABEL[cartItem.size[group]].label}
                  </div>
                ))}
              </>
            ) : (
              <>
                {cartItem.isOneSize ? (
                  <div> One Size</div>
                ) : (
                  <div>
                    {cartItem.category === 'Kids'
                      ? KIDS_SIZES_LABEL[cartItem.size].label
                      : SIZES_LABEL[cartItem.size].label}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <div>${calculateTotal(cartItem.qty, cartItem.price)}</div>
    </div>
  );
};
export default CartCard;
