'use client';

import Spinner from '@/components/anim/Spinner';
import CartCard from '@/components/cards/CartCard';
import EmptyCart from '@/components/icons/EmptyCart';
import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import CollectionHeader from '@/components/typography/CollectionHeader';
import StyledLink from '@/components/ui/StyledLink';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { handleSuccess } from '@/lib/toast/handleSuccess';
import { useEffect, useState } from 'react';

const Cart = () => {
  const { cart, emptyCart, removeFromCart, updateQty } = useCart();
  const { showToast } = useToast();

  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true); // Ensures the component is hydrated
  }, []);

  const emptyCartHandler = () => {
    const confirmEmpty = confirm(
      'Are you sure you want to empty the cart? This CANNOT be reversed!'
    );
    if (confirmEmpty) {
      emptyCart();
    }
  };

  const removeFromCartHandler = (id, size, selectedColour) => {
    const confirmRemove = confirm('Are you sure you want to remove this item?');
    if (confirmRemove) {
      removeFromCart(id, size, selectedColour);
      handleSuccess(showToast, 'Product removed from cart.');
    }
  };

  return (
    <MainLayout>
      <Container classes="pb-10">
        <div>
          <CollectionHeader className="mb-8">Your Cart</CollectionHeader>
          {isHydrated ? (
            <>
              {cart.orderItems.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    {/* <button
                  onClick={emptyCart}
                  className="text-sm font-bold mb-2 uppercase"
                >
                  Empty Cart
                </button> */}
                    {cart.orderItems.map((item, idx) => (
                      <CartCard
                        key={`${item.id}-${item.selectedColour}-${item.size}-${idx}`}
                        updateQty={updateQty}
                        removeFromCart={removeFromCartHandler}
                        cartItem={item}
                      />
                    ))}
                  </div>

                  <div className="md:justify-self-end">
                    <div className="grid grid-cols-2">
                      <span>Subtotal: </span>
                      <span className="text-right">
                        ${cart.subTotal?.toFixed(2)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2">
                      <span>Delivery Fee: </span>
                      <span className="text-right">
                        ${cart.shippingCost?.toFixed(2)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2">
                      <span>Tax: </span>
                      <span className="text-right">
                        ${cart.tax?.toFixed(2)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 mt-8 uppercase text-xl font-semibold">
                      <span>Total: </span>
                      <span className="text-right">
                        ${cart.total?.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-base text-center my-8 font-bold">
                      {cart.subTotal < 160
                        ? `You are $${(160 - cart.subTotal)?.toFixed(
                            2
                          )} away from Free shipping!`
                        : 'You qualify for free shipping!'}
                    </div>
                    <div className="flex flex-wrap gap-6 mt-8">
                      <StyledLink
                        linkText="Proceed to Checkout"
                        path="/checkout"
                      />
                      <StyledLink
                        linkText="Continue Shopping"
                        path="/collections"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="max-w-2xl mx-auto shadow-lg rounded-se-lg text-center p-8">
                  <div className="text-brand text-center">
                    <EmptyCart width={100} height={100} className="mx-auto" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold my-8">
                      Your cart is empty
                    </h2>
                    <StyledLink linkText="Shop Now" path="/collections" />
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="min-h-screen flex justify-center items-center fixed inset-0">
              <Spinner
                spinnerColor="text-primary"
                spinnerHeight="h-1/5"
                spinnerWidth="w-1/5"
              />
            </div>
          )}
        </div>
      </Container>
    </MainLayout>
  );
};
export default Cart;
