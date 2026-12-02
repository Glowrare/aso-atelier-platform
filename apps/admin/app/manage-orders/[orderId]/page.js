'use client';

import Spinner from '@/components/anim/Spinner';
import CartCard from '@/components/cards/CartCard';
import SidebarLayout from '@/components/layout/SidebarLayout';
import HeadingOne from '@/components/typography/HeadingOne';
import AltStyledLink from '@/components/ui/AltStyledLink';
import StyledButton from '@/components/ui/StyledButton';
import { useAuth } from '@/context/AuthProvider';
import { useToast } from '@/context/ToastContext';
import { DELIVERY_STATUS } from '@/lib/static/status';
import { handleError } from '@/lib/toast/handleError';
import { handleSuccess } from '@/lib/toast/handleSuccess';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const ManageOrder = ({ params }) => {
  const { orderId } = params;
  const { showToast } = useToast();
  const { user } = useAuth();
  const router = useRouter();

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(false);

  const fetchOrderById = async (docId) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/orders/by-id?docId=${docId}`);
      const data = await response.json();

      if (response.ok) {
        setSelectedOrder(data.order);
      } else {
        setError(data.message || 'Failed to fetch the order.');
      }
    } catch (err) {
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const markOrderAsDelivered = async () => {
    setUpdating(true);
    try {
      const response = await fetch(`/api/orders/by-id?docId=${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ approvedBy: user.uid }),
      });

      const data = await response.json();

      if (response.ok) {
        handleSuccess(showToast, 'Order marked as delivered successfully!');
        router.push('/manage-orders');
      } else {
        handleError(
          showToast,
          'Something went wrong. Please refresh and check again.'
        );
      }
    } catch (err) {
      handleError(
        showToast,
        'Something went wrong. Please refresh and check again.'
      );
    } finally {
      setUpdating(false);
    }
  };

  useEffect(() => {
    fetchOrderById(orderId);
  }, [orderId]);

  return (
    <SidebarLayout>
      <div className="my-6">
        <AltStyledLink linkText="Back to Orders List" path="/manage-orders" />
      </div>
      <HeadingOne>Order Detail</HeadingOne>
      {loading ? (
        <div>
          <Spinner spinnerHeight="h-20" spinnerWidth="h-20" />
        </div>
      ) : (
        <>
          {error ? (
            <div className="text-center">
              <div className="text-2xl mb-6">Something Went wrong</div>
              <div>
                <StyledButton
                  btnText="Try again"
                  clickHandler={() => fetchOrderById(orderId)}
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div>
                {selectedOrder.orderItems.map((item, idx) => (
                  <CartCard
                    key={`${item.id}-${item.selectedColour}-${item.size}-${idx}`}
                    cartItem={item}
                  />
                ))}
              </div>
              <div className="md:justify-self-end">
                <div className="grid grid-cols-2">
                  <span>Subtotal: </span>
                  <span className="text-right">
                    ${selectedOrder.subTotal.toFixed(2)}
                  </span>
                </div>
                <div className="grid grid-cols-2">
                  <span>Delivery Fee: </span>
                  <span className="text-right">
                    ${selectedOrder.shippingCost.toFixed(2)}
                  </span>
                </div>
                <div className="grid grid-cols-2">
                  <span>Tax: </span>
                  <span className="text-right">
                    ${selectedOrder.tax.toFixed(2)}
                  </span>
                </div>
                <div className="grid grid-cols-2 mt-8 uppercase text-xl font-semibold">
                  <span>Total: </span>
                  <span className="text-right">
                    ${selectedOrder.total.toFixed(2)}
                  </span>
                </div>
                <div className="mt-8">
                  {selectedOrder.deliveryStatus === DELIVERY_STATUS.pending && (
                    <StyledButton
                      btnText={updating ? 'Updating' : 'Mark as Delivered'}
                      clickHandler={markOrderAsDelivered}
                      isDisabled={updating}
                    />
                  )}
                  {selectedOrder.deliveryStatus ===
                    DELIVERY_STATUS.cancelled && (
                    <span className="font-bold">Order Cancelled</span>
                  )}
                  {selectedOrder.deliveryStatus ===
                    DELIVERY_STATUS.delivered && (
                    <span className="font-bold">
                      Order Delivered on{' '}
                      {new Date(
                        selectedOrder.approvedOn?.seconds * 1000
                      ).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </SidebarLayout>
  );
};
export default ManageOrder;
