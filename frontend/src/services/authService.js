import api from './api';

export async function registerUser(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data.data;
}

export async function loginUser(payload) {
  const { data } = await api.post('/auth/login', payload);
  return data.data;
}

export async function logoutUser() {
  const { data } = await api.post('/auth/logout');
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.data.user;
}

export async function requestPasswordReset(email) {
  const { data } = await api.post('/auth/forgot-password', { email });
  return data;
}

export async function resetPasswordWithToken(payload) {
  const { data } = await api.post('/auth/reset-password', payload);
  return data;
}
