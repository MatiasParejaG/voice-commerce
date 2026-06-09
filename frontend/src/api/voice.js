import api from './axios';

export const voiceApi = {
  search: (q) => api.post('/voice/search', { q }),
  processIntent: (intent, entities = {}) => api.post('/voice/intent', { intent, entities }),
  getCartSummary: () => api.get('/voice/cart-summary'),
};
