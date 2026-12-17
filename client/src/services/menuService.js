import api from './api';

export const menuService = {
  // Categories
  listCategories: (params = {}) => api.get('/categories', { params }),
  createCategory: (payload) => api.post('/categories', payload),
  deleteCategory: (id) => api.delete(`/categories/${id}`),

  // Products
  listProducts: (params = {}) => api.get('/products', { params }),
  createProduct: (payload) => api.post('/products', payload),
  updateProduct: (id, payload) => api.put(`/products/${id}`, payload),
  deleteProduct: (id) => api.delete(`/products/${id}`),
  uploadProductImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/products/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 30000,
    });
  },
};
