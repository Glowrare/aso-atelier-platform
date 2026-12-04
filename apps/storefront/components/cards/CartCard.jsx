'use client';

import { useColours } from '@/context/ColoursContext';
import { getColourDetailsById } from '@/lib/helpers/getColourDetailsById';
import { KIDS_SIZES_LABEL, SIZES_LABEL } from '@/lib/static/sizing';
import Image from '@/components/ui/ProductImage';
import Delete from '../icons/Delete';

const calculateTotal = (qty, price) => {
  return (qty * price)?.toFixed(2);
};

const CartCard = ({ cartItem, updateQty, removeFromCart }) => {
  const { colours } = useColours();

  return (
    <div className="flex gap-4 justify-between text-base">
      <div className="flex gap-4">
        <div className="relative">
          <Image
            width={150}
            height={150}
            className="object-cover h-28 w-28"
            src={cartItem.image}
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
          <div className="mb-1 text-base">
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
          <div className="flex justify-between gap-3 items-center">
            <div className="py-1 flex gap-4 items-center justify-between font-medium">
              <button
                onClick={() =>
                  updateQty(
                    cartItem.id,
                    cartItem.qty - 1,
                    cartItem.size,
                    cartItem.selectedColour
                  )
                }
                className="text-3xl px-2 disabled:cursor-not-allowed disabled:opacity-20"
                disabled={cartItem.qty === 1}
              >
                -
              </button>
              <span>{cartItem.qty}</span>
              <button
                onClick={() =>
                  updateQty(
                    cartItem.id,
                    cartItem.qty + 1,
                    cartItem.size,
                    cartItem.selectedColour
                  )
                }
                className="text-3xl px-2 disabled:cursor-not-allowed disabled:opacity-20"
                disabled={cartItem.qty === cartItem.maxQty}
              >
                +
              </button>
            </div>
            <div>
              <button
                onClick={() =>
                  removeFromCart(
                    cartItem.id,
                    cartItem.size,
                    cartItem.selectedColour
                  )
                }
                title="Remove from cart"
              >
                <Delete className="text-brand" width={30} height={30} />
                <span className="sr-only">Remove</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div>${calculateTotal(cartItem.qty, cartItem.price)}</div>
    </div>
  );
};
export default CartCard;
