import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  addToCart,
  clearCart as clearCartApi,
  fetchCart,
  removeCartItem,
  updateCartQuantity,
} from '../services/shoppingService';

const EMPTY_CART = {
  id: null,
  items: [],
  itemCount: 0,
  subtotal: 0,
  shippingCost: 0,
  total: 0,
};

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    }
    setLoading(true);
    try {
      const nextCart = await fetchCart();
      setCart(nextCart);
      return nextCart;
    } catch {
      return EMPTY_CART;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addItem = useCallback(async (productId, quantity = 1) => {
    const nextCart = await addToCart(productId, quantity);
    setCart(nextCart);
    return nextCart;
  }, []);

  const updateQuantity = useCallback(async (productId, quantity) => {
    const nextCart = await updateCartQuantity(productId, quantity);
    setCart(nextCart);
    return nextCart;
  }, []);

  const removeItem = useCallback(async (productId) => {
    const nextCart = await removeCartItem(productId);
    setCart(nextCart);
    return nextCart;
  }, []);

  const clearCart = useCallback(async () => {
    const nextCart = await clearCartApi();
    setCart(nextCart);
    return nextCart;
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemCount: cart.itemCount || 0,
        setCart,
        refreshCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
