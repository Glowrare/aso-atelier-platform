'use client';

import { useColours } from '@/context/ColoursContext';
import { getColourDetailsById } from '@/lib/helpers/getColourDetailsById';
import { KIDS_SIZES_LABEL, SIZES_LABEL } from '@/lib/static/sizing';
import Image from 'next/image';

const calculateTotal = (qty, price) => {
  return (qty * price)?.toFixed(2);
};

const OrderCard = ({ orderItem }) => {
  const { colours } = useColours();

  return (
    <div className="flex gap-4 justify-between text-sm">
      <div className="flex gap-4">
        <div className="relative shrink-0">
          <Image
            width={100}
            height={100}
            className="object-cover h-20 w-20"
            src={orderItem.image}
            alt={orderItem.name}
          />
          <div
            className="absolute inline-flex h-8 w-8 rounded-full text-white font-bold
           text-sm bg-gray-700 items-center justify-center -top-2 -right-2"
          >
            {orderItem.qty}
          </div>
        </div>
        <div>
          <div className="mb-1">
            <div>{orderItem.name}</div>
          </div>
          <div className="mb-1 text-sm">
            {!orderItem.isCombo && (
              <div>
                {getColourDetailsById(colours, orderItem.selectedColour)
                  ?.name || 'NA'}
              </div>
            )}
            {orderItem.isCombo ? (
              <>
                {Object.keys(orderItem.size).map((group) => (
                  <div key={group}>
                    {group}:{' '}
                    {group === 'Kids'
                      ? KIDS_SIZES_LABEL[orderItem.size[group]].label
                      : SIZES_LABEL[orderItem.size[group]].label}
                  </div>
                ))}
              </>
            ) : (
              <>
                {orderItem.isOneSize ? (
                  <div> One Size</div>
                ) : (
                  <div>
                    {orderItem.category === 'Kids'
                      ? KIDS_SIZES_LABEL[orderItem.size].label
                      : SIZES_LABEL[orderItem.size].label}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <div>${calculateTotal(orderItem.qty, orderItem.price)}</div>
    </div>
  );
};
export default OrderCard;
