import api from './api';

export async function fetchCategories() {
  const { data } = await api.get('/categories');
  return data.data.categories;
}

export async function fetchCategory(idOrSlug) {
  const { data } = await api.get(`/categories/${encodeURIComponent(idOrSlug)}`);
  return data.data.category;
}

export async function fetchProducts(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== '' && v !== undefined && v !== null && v !== false && v !== 'all'
    )
  );
  const { data } = await api.get('/products', { params: cleanParams });
  return data.data;
}

export async function fetchProductDetail(id) {
  const { data } = await api.get(`/products/${id}`);
  return data.data.product;
}

export async function submitProductReview(payload) {
  const { data } = await api.post('/reviews', payload);
  return data.data.review;
}
