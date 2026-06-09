import api from './axios';

export const productsApi = {
  getAll: (params) => api.get('/products', { params }),
  search: (q) => api.get('/products/search', { params: { q } }),
  getById: (id) => api.get(`/products/${id}`),
  getCategories: () => api.get('/categories'),
};
