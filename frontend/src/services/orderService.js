import api from './api';

export async function validateCoupon(code, subtotal) {
  const { data } = await api.post('/coupons/validate', { code, subtotal });
  return data.data;
}

export async function previewCheckout(couponCode) {
  const { data } = await api.post('/checkout/preview', { couponCode: couponCode || null });
  return data.data;
}

export async function placeOrder(payload) {
  const { data } = await api.post('/checkout', payload);
  return data.data.order;
}

export async function fetchMyOrders(params = {}) {
  const { data } = await api.get('/orders/my', { params });
  return data.data;
}

export async function fetchOrderDetail(idOrNumber) {
  const { data } = await api.get(`/orders/${encodeURIComponent(idOrNumber)}`);
  return data.data.order;
}

export async function cancelOrder(orderId) {
  const { data } = await api.post(`/orders/${orderId}/cancel`);
  return data.data.order;
}
