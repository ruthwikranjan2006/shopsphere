import api from './api';

// Dashboard & Reports
export async function fetchAdminOverview() {
  const { data } = await api.get('/admin/reports/overview');
  return data.data;
}

export async function fetchSalesReport(params = {}) {
  const { data } = await api.get('/admin/reports/sales', { params });
  return data.data;
}

export async function fetchProductPerformanceReport(params = {}) {
  const { data } = await api.get('/admin/reports/products', { params });
  return data.data.products;
}

export async function fetchLowStockReport(threshold = 5) {
  const { data } = await api.get('/admin/reports/low-stock', { params: { threshold } });
  return data.data.products;
}

export async function downloadReportCsv(params = {}) {
  const response = await api.get('/admin/reports/export', {
    params,
    responseType: 'blob',
  });
  return response.data;
}

// Products
export async function fetchAdminProducts(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== 'ALL')
  );
  const { data } = await api.get('/products/admin', { params: clean });
  return data.data;
}

export async function fetchAdminProductById(id) {
  const { data } = await api.get(`/products/${id}`);
  return data.data.product;
}

export async function createAdminProduct(payload) {
  const { data } = await api.post('/products', payload);
  return data.data.product;
}

export async function updateAdminProduct(id, payload) {
  const { data } = await api.patch(`/products/${id}`, payload);
  return data.data.product;
}

export async function updateAdminProductStatus(id, status) {
  const { data } = await api.patch(`/products/${id}/status`, { status });
  return data.data.product;
}

export async function deleteAdminProduct(id) {
  await api.delete(`/products/${id}`);
}

// Categories
export async function fetchAdminCategories() {
  const { data } = await api.get('/categories');
  return data.data.categories;
}

export async function createAdminCategory(payload) {
  const { data } = await api.post('/categories', payload);
  return data.data.category;
}

export async function updateAdminCategory(id, payload) {
  const { data } = await api.patch(`/categories/${id}`, payload);
  return data.data.category;
}

export async function deleteAdminCategory(id) {
  await api.delete(`/categories/${id}`);
}

// Inventory
export async function fetchInventoryList(params = {}) {
  const { data } = await api.get('/inventory', { params });
  return data.data;
}

export async function fetchInventoryMovements(params = {}) {
  const { data } = await api.get('/inventory/movements', { params });
  return data.data;
}

export async function adjustProductInventory(productId, payload) {
  const { data } = await api.post(`/inventory/${productId}/adjust`, payload);
  return data.data;
}

// Orders & Payments
export async function fetchAdminOrders(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== 'ALL')
  );
  const { data } = await api.get('/orders', { params: clean });
  return data.data;
}

export async function fetchAdminOrderDetail(id) {
  const { data } = await api.get(`/orders/${id}`);
  return data.data.order;
}

export async function updateAdminOrderStatus(id, orderStatus) {
  const { data } = await api.patch(`/orders/${id}/status`, { orderStatus });
  return data.data.order;
}

export async function updateAdminPaymentStatus(orderId, payload) {
  const { data } = await api.patch(`/payments/order/${orderId}`, payload);
  return data.data.payment;
}

// Customers
export async function fetchAdminCustomers(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== 'ALL')
  );
  const { data } = await api.get('/users', { params: clean });
  return data.data;
}

export async function fetchAdminCustomerDetail(id) {
  const { data } = await api.get(`/users/${id}`);
  return data.data.customer;
}

export async function updateAdminCustomerStatus(id, accountStatus) {
  const { data } = await api.patch(`/users/${id}/status`, { accountStatus });
  return data.data.user;
}

// Coupons
export async function fetchAdminCoupons() {
  const { data } = await api.get('/coupons');
  return data.data.coupons;
}

export async function createAdminCoupon(payload) {
  const { data } = await api.post('/coupons', payload);
  return data.data.coupon;
}

export async function updateAdminCoupon(id, payload) {
  const { data } = await api.patch(`/coupons/${id}`, payload);
  return data.data.coupon;
}

export async function deleteAdminCoupon(id) {
  await api.delete(`/coupons/${id}`);
}

// Reviews
export async function fetchAdminReviews(status) {
  const params = status && status !== 'ALL' ? { status } : {};
  const { data } = await api.get('/reviews', { params });
  return data.data.reviews;
}

export async function moderateAdminReview(id, status) {
  const { data } = await api.patch(`/reviews/${id}/moderate`, { status });
  return data.data.review;
}

// Notifications
export async function fetchAdminNotifications(unreadOnly = false) {
  const { data } = await api.get('/notifications', {
    params: unreadOnly ? { unreadOnly: 'true' } : {},
  });
  return data.data;
}

export async function markNotificationRead(id) {
  const { data } = await api.patch(`/notifications/${id}/read`);
  return data.data.notification;
}

export async function markAllNotificationsRead() {
  await api.patch('/notifications/read-all');
}
