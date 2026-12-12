import api from './api';

export const searchService = {
  async searchProperties(params = {}) {
    const response = await api.get('/search', { params });
    return response.data;
  },

  async searchMap(params = {}) {
    const response = await api.get('/search/map', { params });
    return response.data?.data || [];
  },

  async getFilters() {
    const response = await api.get('/search/filters');
    return response.data?.data || {};
  }
};
