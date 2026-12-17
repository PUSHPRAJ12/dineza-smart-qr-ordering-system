import api from './api';

export const waiterCallService = {
  create: (payload) => api.post('/waiter-calls', payload),
  list: () => api.get('/waiter-calls'),
  accept: (id) => api.patch(`/waiter-calls/${id}/accept`),
  complete: (id) => api.patch(`/waiter-calls/${id}/complete`),
  cancel: (id) => api.patch(`/waiter-calls/${id}/cancel`),
  reassign: (id, waiterId) => api.patch(`/waiter-calls/${id}/reassign`, { waiterId }),
};
