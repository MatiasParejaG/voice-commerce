import api from './axios';

export const ordersApi = {
  getOrders: () => api.get('/orders'),
  getOrderById: (id) => api.get(`/orders/${id}`),
  checkout: (data) => api.post('/checkout', data),
};
