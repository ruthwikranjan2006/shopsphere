import api from './api';

/**
 * Fetch backend and database health status.
 * @returns {Promise<object>} Health payload from /api/health
 */
export async function checkSystemHealth() {
  const { data } = await api.get('/health');
  return data;
}
