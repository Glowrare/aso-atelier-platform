'use client';

import Spinner from '@/components/anim/Spinner';
import SidebarLayout from '@/components/layout/SidebarLayout';
import HeadingOne from '@/components/typography/HeadingOne';
import StyledButton from '@/components/ui/StyledButton';
import StyledLink from '@/components/ui/StyledLink';
import { useEffect, useState } from 'react';

const ManageOrders = () => {
  const [ordersList, setOrdersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/orders');
      const data = await response.json();

      if (response.ok) {
        setOrdersList(data.orders);
      } else {
        setError(data.message || 'Failed to fetch orders.');
      }
    } catch (err) {
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);
  return (
    <SidebarLayout>
      <HeadingOne>Manage Orders</HeadingOne>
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
                <StyledButton btnText="Try again" clickHandler={fetchOrders} />
              </div>
            </div>
          ) : (
            <>
              {ordersList.length > 0 ? (
                <div className="overflow-x-auto p-4 text-base">
                  <table className="min-w-full border-collapse border border-gray-300 text-center text-base">
                    <thead>
                      <tr>
                        <th className="p-2">SN</th>
                        <th className="p-2">Order No</th>
                        <th className="p-2">Ordered on</th>
                        <th className="p-2">Delivery Status</th>
                        <th className="p-2">Total Amount</th>
                        <th className="p-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ordersList.map((order, idx) => (
                        <tr key={order.id} className="odd:bg-gray-200">
                          <td className="p-2">{idx + 1}</td>
                          <td className="p-2">{order.orderId}</td>
                          <td className="p-2">
                            {new Date(
                              order.orderedOn.seconds * 1000
                            ).toLocaleDateString()}
                          </td>
                          <td className="p-2">{order.deliveryStatus}</td>
                          <td className="p-2">${order.total.toFixed(2)}</td>
                          <td className="p-2">
                            <StyledLink
                              linkText="View"
                              path={`/manage-orders/${order.id}`}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="max-w-lg mx-auto bg-background/50 min-h-60 shadow-lg rounded-se-2xl px-5 py-8">
                  <p className="uppercase text-center">
                    No Order to show at this time.
                  </p>
                </div>
              )}
            </>
          )}
        </>
      )}
    </SidebarLayout>
  );
};
export default ManageOrders;
