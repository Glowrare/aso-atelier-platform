'use client';

import stringifyWithSortedKeys from '@/lib/helpers/stringifyWithSortedKeys';
import { createContext, useContext, useState } from 'react';

const CartContext = createContext();
const TAX_RATE = 0.13;
const SHIPPING_RATE = 5.99;
const FREE_SHIPPING_AMOUNT = 160;

export function CartProvider({ children }) {
  // Helper functions
  const isBrowser = typeof window !== 'undefined';

  const loadFromLocalStorage = (key, defaultValue) => {
    if (!isBrowser) return defaultValue; // Avoid accessing localStorage on the server

    try {
      const savedData = localStorage.getItem(key);
      return savedData ? JSON.parse(savedData) : defaultValue;
    } catch (error) {
      console.error('Error accessing localStorage:', error);
      return defaultValue;
    }
  };

  const saveToLocalStorage = (key, value) => {
    if (isBrowser) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
    }
  };

  /** @param {OrderItem[]} orderItems @returns {CartTotals} */
  const calculateCartTotals = (orderItems) => {
    const subTotalVal = orderItems.reduce(
      (total, item) => total + item.qty * item.price,
      0
    );
    const subTotal = parseFloat(subTotalVal?.toFixed(2));
    const shippingCost =
      subTotal >= FREE_SHIPPING_AMOUNT
        ? 0
        : parseFloat(SHIPPING_RATE?.toFixed(2));
    const tax = parseFloat((TAX_RATE * subTotal)?.toFixed(2));
    const total = subTotal + shippingCost + tax;

    return {
      subTotal,
      shippingCost,
      tax,
      total: parseFloat(total?.toFixed(2)),
    };
  };

  // State management
  const [orderItem, setOrderItem] = useState({});
  const [userCart, setUserCart] = useState(
    /** @returns {Cart} */
    () => loadFromLocalStorage('cart', { orderItems: [] })
  );

  const setOrderHandler = (item) => {
    setOrderItem(item);
  };

  /** @param {OrderItem} newItem */
  const addToCartHandler = (newItem) => {
    setUserCart((prevCart) => {
      const cartItems = [...prevCart.orderItems];
      const itemIndex = cartItems.findIndex((item) => {
        if (newItem.isCombo) {
          // Compare combo sizes as objects
          return (
            item.id === newItem.id &&
            stringifyWithSortedKeys(item.size) ===
              stringifyWithSortedKeys(newItem.size) &&
            item.selectedColour === newItem.selectedColour
          );
        } else {
          // Regular comparison
          return (
            item.id === newItem.id &&
            item.size === newItem.size &&
            item.selectedColour === newItem.selectedColour
          );
        }
      });

      if (itemIndex !== -1) {
        const existingItem = cartItems[itemIndex];
        const newQty = existingItem.qty + newItem.qty;
        cartItems[itemIndex].qty = Math.min(newQty, newItem.maxQty);
      } else {
        cartItems.push(newItem);
      }

      const totals = calculateCartTotals(cartItems);
      const updatedCart = { ...prevCart, orderItems: cartItems, ...totals };

      saveToLocalStorage('cart', updatedCart);
      return updatedCart;
    });
  };

  const removeFromCartHandler = (
    orderItemId,
    orderItemSize,
    orderItemColour
  ) => {
    setUserCart((prevCart) => {
      const updatedCart = {
        ...prevCart,
        orderItems: prevCart.orderItems.filter((item) => {
          if (item.isCombo) {
            return !(
              item.id === orderItemId &&
              stringifyWithSortedKeys(item.size) ===
                stringifyWithSortedKeys(orderItemSize) &&
              item.selectedColour === orderItemColour
            );
          } else {
            return !(
              item.id === orderItemId &&
              item.size === orderItemSize &&
              item.selectedColour === orderItemColour
            );
          }
        }),
      };

      const totals = calculateCartTotals(updatedCart.orderItems);
      const finalCart = { ...updatedCart, ...totals };

      saveToLocalStorage('cart', finalCart);
      return finalCart;
    });
  };

  const emptyCartHandler = () => {
    const emptyCart = {
      orderItems: [],
      subTotal: 0,
      shippingCost: 0,
      tax: 0,
      total: 0,
    };
    setUserCart(emptyCart);
    saveToLocalStorage('cart', emptyCart);
  };

  const updateQtyHandler = (
    orderItemId,
    newQty,
    orderItemSize,
    orderItemColour
  ) => {
    if (newQty <= 0) {
      return removeFromCartHandler(orderItemId, orderItemSize, orderItemColour);
    }

    setUserCart((prevCart) => {
      const updatedItems = prevCart.orderItems.map((item) => {
        if (item.isCombo) {
          if (
            item.id === orderItemId &&
            stringifyWithSortedKeys(item.size) ===
              stringifyWithSortedKeys(orderItemSize) &&
            item.selectedColour === orderItemColour
          ) {
            return { ...item, qty: newQty };
          }
        } else {
          if (
            item.id === orderItemId &&
            item.size === orderItemSize &&
            item.selectedColour === orderItemColour
          ) {
            return { ...item, qty: newQty };
          }
        }
        return item;
      });

      const totals = calculateCartTotals(updatedItems);
      const updatedCart = { ...prevCart, orderItems: updatedItems, ...totals };

      saveToLocalStorage('cart', updatedCart);
      return updatedCart;
    });
  };

  const addShippingAddressHandler = (address) => {
    setUserCart((prevCart) => {
      const updatedCart = { ...prevCart, shippingAddress: address };
      saveToLocalStorage('cart', updatedCart);
      return updatedCart;
    });
  };

  const context = {
    cart: userCart,
    addToCart: addToCartHandler,
    removeFromCart: removeFromCartHandler,
    addShippingAddress: addShippingAddressHandler,
    updateQty: updateQtyHandler,
    emptyCart: emptyCartHandler,
    itemCount: userCart.orderItems.length,
    order: orderItem,
    setOrder: setOrderHandler,
  };

  return (
    <CartContext.Provider value={context}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
