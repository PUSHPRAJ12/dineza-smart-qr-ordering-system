import api from './api';

export const sessionService = {
  start: (payload) => api.post('/sessions/start', payload),
  getActiveByTable: (table, token) =>
    api.get('/sessions/active-by-table', { params: { table, token } }),
  list: (status) => api.get('/sessions', { params: status ? { status } : {} }),
  getBill: (id) => api.get(`/sessions/${id}/bill`),
  requestBill: (id) => api.post(`/sessions/${id}/request-bill`),
  generateBill: (id) => api.post(`/sessions/${id}/generate-bill`),
  payment: (id, payload) => api.post(`/sessions/${id}/payment`, payload),
  close: (id) => api.post(`/sessions/${id}/close`),
};
