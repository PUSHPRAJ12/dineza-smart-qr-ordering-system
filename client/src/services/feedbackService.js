import api from './api';

export const feedbackService = {
  create: (payload) => api.post('/feedback', payload),
  list: () => api.get('/feedback'),
};
