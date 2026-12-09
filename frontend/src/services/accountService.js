import api from './api';

export async function fetchMyProfile() {
  const { data } = await api.get('/users/me');
  return data.data.user;
}

export async function updateMyProfile(payload) {
  const { data } = await api.patch('/users/me', payload);
  return data.data.user;
}

export async function changeMyPassword(payload) {
  const { data } = await api.patch('/users/me/password', payload);
  return data;
}

export async function fetchAddresses() {
  const { data } = await api.get('/addresses');
  return data.data.addresses;
}

export async function createAddress(payload) {
  const { data } = await api.post('/addresses', payload);
  return data.data.address;
}

export async function updateAddress(id, payload) {
  const { data } = await api.patch(`/addresses/${id}`, payload);
  return data.data.address;
}

export async function deleteAddress(id) {
  await api.delete(`/addresses/${id}`);
}
