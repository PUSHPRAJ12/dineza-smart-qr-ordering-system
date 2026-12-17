import api from './api';

export const authService = {
  login: (payload) => api.post('/auth/login', payload),
  me: () => api.get('/auth/me'),
  listStaff: (role) => api.get('/auth/staff', { params: role ? { role } : {} }),
  createStaff: (payload) => api.post('/auth/staff', payload),
  updateStaff: (id, payload) => api.patch(`/auth/staff/${id}`, payload),
};
