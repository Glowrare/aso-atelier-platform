'use client';

import Spinner from '@/components/anim/Spinner';
import OrderCard from '@/components/cards/OrderCard';
import BaseInput from '@/components/form/BaseInput';
import BasicModal from '@/components/toast/BasicModal';
import CollectionHeader from '@/components/typography/CollectionHeader';
import AltStyledButton from '@/components/ui/AltStyledButton';
import StyledButton from '@/components/ui/StyledButton';
import StyledLink from '@/components/ui/StyledLink';
import { useAuth } from '@/context/AuthProvider';
import { useToast } from '@/context/ToastContext';
import { DELIVERY_STATUS } from '@/lib/static/status';
import { handleError } from '@/lib/toast/handleError';
import { handleSuccess } from '@/lib/toast/handleSuccess';
import Image from 'next/image';
import { useEffect, useState } from 'react';

const OrderHistory = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [distinctItems, setDistinctItems] = useState([]);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [ratings, setRatings] = useState([]);
  const [reviewTitle, setReviewTitle] = useState('');

  const orderDetailsHandler = (order) => {
    setSelectedOrder(order);
    setIsDetailsModalOpen(true);
  };

  const reviewHandler = (order) => {
    setSelectedOrder(order);
    const distinctOrderItems = Array.from(
      new Set(order.orderItems.map((item) => item.id))
    ).map((id) => order.orderItems.find((item) => item.id === id));
    setDistinctItems(distinctOrderItems);
    setIsDetailsModalOpen(false);
    setIsReviewModalOpen(true);

    // Initialize ratings for distinct items
    const initialRatings = distinctOrderItems.reduce((acc, item) => {
      acc[item.id] = { starRating: 0, comment: '' };
      return acc;
    }, {});
    setRatings(initialRatings);
  };

  const handleRating = (productId, value) => {
    setRatings((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], starRating: value },
    }));
  };

  const handleCommentChange = (productId, comment) => {
    setRatings((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], comment },
    }));
  };

  const updateOrderReview = async () => {
    const isValid = Object.values(ratings).every((r) => r.starRating > 0);
    if (!isValid) {
      handleError(showToast, 'Please complete all ratings.');
      return;
    }

    const ratingsMap = distinctItems.map((item) => ({
      prodId: item.id,
      rating: ratings[item.id].starRating,
      comment: ratings[item.id].comment,
      title: reviewTitle,
    }));

    const reviewData = {
      reviews: ratingsMap,
      reviewedOn: new Date().toISOString(),
      userId: user.uid,
      orderId: selectedOrder.id,
    };

    setIsReviewing(true);

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewData),
      });

      if (response.ok) {
        setIsReviewModalOpen(false);
        handleSuccess(showToast, 'Review submitted successfully!');
        fetchUserOrders(user.uid);
      } else {
        handleError(showToast, 'Failed to submit the review.');
      }
    } catch (error) {
      handleError(showToast, 'Something went wrong. Please try again.');
    } finally {
      setIsReviewing(false);
    }
  };

  const cancelHandler = async (order) => {
    const confirmCancel = confirm(
      'Are you sure you want to cancel this order? This CANNOT be reversed!'
    );
    if (confirmCancel) {
      setIsCancelling(true);
      try {
        setIsDetailsModalOpen(false);
        const response = await fetch(`/api/order?docId=${order.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();

        if (response.ok) {
          handleSuccess(
            showToast,
            'Order cancelled successfully. Your refund will be processed within 5 to 7 business days.'
          );
          fetchUserOrders(user.uid);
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
        setIsCancelling(false);
      }
    }
  };

  const handleModalAction = () => {
    if (selectedOrder.deliveryStatus === DELIVERY_STATUS.pending) {
      cancelHandler(selectedOrder);
    } else if (
      selectedOrder.deliveryStatus === DELIVERY_STATUS.delivered &&
      !selectedOrder.reviewed
    ) {
      reviewHandler(selectedOrder);
    }
  };

  const fetchUserOrders = async (userId) => {
    try {
      const response = await fetch(`/api/order?userId=${userId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }

      const data = await response.json();
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserOrders(user.uid);
  }, [user]);

  if (loading) {
    return (
      <div>
        <CollectionHeader>Order History</CollectionHeader>
        <p>Loading your orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <CollectionHeader>Order History</CollectionHeader>
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div>
      <CollectionHeader>Order History</CollectionHeader>
      {orders.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="text-base w-full">
            <thead className="hidden sm:table-header-group">
              <tr className="py-2 text-left">
                <th className="p-2">Order Date</th>
                <th className="p-2">Order No</th>
                <th className="p-2">Total</th>
                <th className="p-2">Status</th>
                <th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((orderItem) => (
                <tr key={orderItem.id} className="odd:bg-gray-200">
                  <td
                    data-label="Order Date"
                    className="block sm:table-cell custom-before-content before:sm:hidden"
                  >
                    {orderItem.orderedOn
                      ? new Date(
                          orderItem.orderedOn.seconds * 1000
                        ).toLocaleDateString()
                      : 'N/A'}
                  </td>
                  <td
                    className="whitespace-nowrap block sm:table-cell custom-before-content before:sm:hidden"
                    data-label="Order No"
                  >
                    {orderItem.orderId}
                  </td>
                  <td
                    className="block sm:table-cell custom-before-content before:sm:hidden"
                    data-label="Total"
                  >
                    {orderItem.total?.toFixed(2)}
                  </td>
                  <td
                    className="block sm:table-cell custom-before-content before:sm:hidden"
                    data-label="Status"
                  >
                    {orderItem.deliveryStatus}
                  </td>
                  <td
                    className="block sm:table-cell custom-before-content before:sm:hidden"
                    data-label="Actions"
                  >
                    <div className="flex flex-col lg:flex-row gap-4">
                      <StyledButton
                        btnText="View Details"
                        clickHandler={() => orderDetailsHandler(orderItem)}
                      />
                      {orderItem.deliveryStatus === DELIVERY_STATUS.pending && (
                        <AltStyledButton
                          btnText="Cancel"
                          clickHandler={() => cancelHandler(orderItem)}
                        />
                      )}
                      {orderItem.deliveryStatus === DELIVERY_STATUS.delivered &&
                        !orderItem.reviewed && (
                          <AltStyledButton
                            btnText="Review"
                            clickHandler={() => reviewHandler(orderItem)}
                          />
                        )}
                      {orderItem.deliveryStatus === DELIVERY_STATUS.delivered &&
                        orderItem.reviewed && (
                          <div className="bg-green-700 text-white font-semibold px-4 rounded-full flex justify-center items-center">
                            Reviewed
                          </div>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center mt-10">
          <div>You have no order to show at this time</div>
          <div className="mt-6">
            <StyledLink linkText="Shop now" path="/collections" />
          </div>
        </div>
      )}
      {selectedOrder && (
        <BasicModal
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
          closeOnOverlayClick={true}
          title="Order Details"
          actionHandler={handleModalAction}
          actionLabel={
            selectedOrder.deliveryStatus === DELIVERY_STATUS.pending
              ? 'Cancel Order'
              : selectedOrder.deliveryStatus === DELIVERY_STATUS.delivered &&
                !selectedOrder.reviewed
              ? 'Review Order'
              : ''
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-base mb-4">
            <div>
              {selectedOrder.orderItems.map((orderItem, idx) => (
                <OrderCard key={idx} orderItem={orderItem} />
              ))}
            </div>
            <div>
              <div className="mb-4 font-semibold">
                <div>Shipping Details</div>
                <div className="font-semibold">
                  {selectedOrder.shippingDetails.firstName}{' '}
                  {selectedOrder.shippingDetails.lastName}
                </div>
                <div>
                  {selectedOrder.shippingDetails.aptSuite && (
                    <>({selectedOrder.shippingDetails.aptSuite}) </>
                  )}
                  {selectedOrder.shippingDetails.address}{' '}
                  {selectedOrder.shippingDetails.city}{' '}
                  {selectedOrder.shippingDetails.state}{' '}
                  {selectedOrder.shippingDetails.country}{' '}
                  {selectedOrder.shippingDetails.zip}
                </div>
              </div>
              <div className="border border-black bg-gray-300 p-2">
                <div>Subtotal: {selectedOrder.subTotal}</div>
                <div>Delivery Fee: {selectedOrder.shippingCost}</div>
                <div>Tax: {selectedOrder.tax}</div>
                <div>Total: {selectedOrder.subTotal}</div>
              </div>
            </div>
          </div>
        </BasicModal>
      )}
      <BasicModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        closeOnOverlayClick={true}
        title="Order Review"
        actionHandler={updateOrderReview}
        actionLabel="Submit Review"
      >
        <div className="space-y-4">
          {distinctItems.map((item) => (
            <div key={item.id} className="space-y-2">
              <div className="flex gap-4 flex-wrap justify-between">
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <div className="flex space-x-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <label
                        key={star}
                        className="cursor-pointer"
                        title={`${star} ${star === 1 ? 'star' : 'stars'}`}
                      >
                        <input
                          type="radio"
                          name={`rating-${item.id}`}
                          value={star}
                          className="hidden"
                          onChange={() => handleRating(item.id, star)}
                        />
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={24}
                          height={24}
                          viewBox="0 0 24 24"
                          fill={
                            ratings[item.id]?.starRating >= star
                              ? '#FFD700'
                              : 'none'
                          }
                          stroke={
                            ratings[item.id]?.starRating >= star
                              ? '#FFD700'
                              : '#D1D5DB'
                          }
                          className={`w-8 h-8 ${
                            ratings[item.id]?.starRating >= star
                              ? 'text-yellow-400'
                              : 'text-gray-400'
                          }`}
                        >
                          <path d="m12 16.102l-3.63 2.192q-.16.079-.297.064q-.136-.016-.265-.094q-.13-.08-.196-.226t-.012-.319l.966-4.11l-3.195-2.77q-.135-.11-.178-.263t.019-.293t.165-.23q.104-.087.28-.118l4.216-.368l1.644-3.892q.068-.165.196-.238T12 5.364t.288.073t.195.238l1.644 3.892l4.215.368q.177.03.281.119q.104.088.166.229q.061.14.018.293t-.178.263l-3.195 2.77l.966 4.11q.056.171-.011.318t-.197.226q-.128.08-.265.095q-.136.015-.296-.064z"></path>
                        </svg>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <Image
                    className="w-24 h-24 object-cover"
                    alt={item.name}
                    src={item.image}
                    width={100}
                    height={100}
                  />
                </div>
              </div>
              <div>
                <label className={`block text-base`}>
                  Your Review (optional)
                </label>
                <textarea
                  placeholder="Tell us more about your rating"
                  value={ratings[item.id]?.comment || ''}
                  onChange={(e) => handleCommentChange(item.id, e.target.value)}
                  className="border bg-background border-black rounded-lg p-2 w-full"
                ></textarea>
              </div>
            </div>
          ))}
          <BaseInput
            labelText="Review Title (optional)"
            placeholder="What's your review about?"
            value={reviewTitle}
            changeHandler={(e) => setReviewTitle(e.target.value)}
            isRequired={false}
          />
        </div>
        <div className="mb-8"></div>
      </BasicModal>
      {isCancelling ||
        (isReviewing && (
          <div className="text-center">
            <Spinner
              spinnerColor="text-primary"
              spinnerHeight="h-20"
              spinnerWidth="w-20"
            />
          </div>
        ))}
    </div>
  );
};
export default OrderHistory;
