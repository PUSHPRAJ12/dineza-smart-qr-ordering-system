import api from './api';

export const fetchHealthStatus = () => api.get('/health');
