import api from './api';

export const propertyService = {
  async createProperty(propertyData) {
    const response = await api.post('/properties', propertyData);
    return response.data?.property;
  },

  async uploadPhotos(files) {
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('photos', files[i]);
    }
    const response = await api.post('/properties/upload-photos', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data?.photos || [];
  },

  async getMyListings() {
    const response = await api.get('/properties/host/my-listings');
    return response.data?.properties || [];
  },

  async getPropertyById(id) {
    const response = await api.get(`/properties/${id}`);
    return response.data?.property;
  },

  async updateProperty(id, propertyData) {
    const response = await api.put(`/properties/${id}`, propertyData);
    return response.data?.property;
  },

  async deleteProperty(id) {
    const response = await api.delete(`/properties/${id}`);
    return response.data;
  },

  async getCategories() {
    const response = await api.get('/categories');
    return response.data?.categories || [];
  },

  async getAmenities() {
    const response = await api.get('/amenities');
    return response.data?.amenities || [];
  },

  async getFullDetail(id) {
    const response = await api.get(`/properties/${id}/detail`);
    return response.data?.property;
  },

  async getAvailability(id, params) {
    const response = await api.get(`/properties/${id}/availability`, { params });
    return response.data?.availability || [];
  },

  async calculatePrice(id, data) {
    const response = await api.post(`/properties/${id}/calculate-price`, data);
    return response.data?.breakdown;
  },

  async getReviews(id, params) {
    const response = await api.get(`/properties/${id}/reviews`, { params });
    return response.data?.reviews || [];
  },
};
