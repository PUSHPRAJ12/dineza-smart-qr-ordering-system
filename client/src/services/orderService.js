import api from './api';

export const orderService = {
  list: () => api.get('/orders'),
  create: (payload) => api.post('/orders', payload),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, status ? { status } : {}),
};
