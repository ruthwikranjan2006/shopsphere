import api from './api';

export async function fetchCart() {
  const { data } = await api.get('/cart');
  return data.data.cart;
}

export async function addToCart(productId, quantity = 1) {
  const { data } = await api.post('/cart/items', { productId, quantity });
  return data.data.cart;
}

export async function updateCartQuantity(productId, quantity) {
  const { data } = await api.patch(`/cart/items/${productId}`, { quantity });
  return data.data.cart;
}

export async function removeCartItem(productId) {
  const { data } = await api.delete(`/cart/items/${productId}`);
  return data.data.cart;
}

export async function clearCart() {
  const { data } = await api.delete('/cart');
  return data.data.cart;
}

export async function fetchWishlist() {
  const { data } = await api.get('/wishlist');
  return data.data.wishlist;
}

export async function addToWishlist(productId) {
  const { data } = await api.post('/wishlist/items', { productId });
  return data.data.wishlist;
}

export async function removeFromWishlist(productId) {
  const { data } = await api.delete(`/wishlist/items/${productId}`);
  return data.data.wishlist;
}

export async function moveWishlistToCart(productId) {
  const { data } = await api.post(`/wishlist/items/${productId}/move-to-cart`);
  return data.data;
}
