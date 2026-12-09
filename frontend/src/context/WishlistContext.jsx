import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';
import {
  addToWishlist,
  fetchWishlist,
  moveWishlistToCart,
  removeFromWishlist,
} from '../services/shoppingService';

const EMPTY_WISHLIST = { id: null, items: [] };

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { setCart } = useCart();
  const [wishlist, setWishlist] = useState(EMPTY_WISHLIST);
  const [loading, setLoading] = useState(false);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist(EMPTY_WISHLIST);
      return EMPTY_WISHLIST;
    }
    setLoading(true);
    try {
      const next = await fetchWishlist();
      setWishlist(next);
      return next;
    } catch {
      return EMPTY_WISHLIST;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const isWishlisted = useCallback(
    (productId) => wishlist.items.some((item) => item.productId === productId),
    [wishlist.items]
  );

  const toggleWishlist = useCallback(
    async (productId) => {
      if (isWishlisted(productId)) {
        const next = await removeFromWishlist(productId);
        setWishlist(next);
        return false;
      }
      const next = await addToWishlist(productId);
      setWishlist(next);
      return true;
    },
    [isWishlisted]
  );

  const removeItem = useCallback(async (productId) => {
    const next = await removeFromWishlist(productId);
    setWishlist(next);
    return next;
  }, []);

  const moveToCart = useCallback(
    async (productId) => {
      const data = await moveWishlistToCart(productId);
      setCart(data.cart);
      setWishlist(data.wishlist);
      return data;
    },
    [setCart]
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        isWishlisted,
        refreshWishlist,
        toggleWishlist,
        removeItem,
        moveToCart,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return ctx;
}
