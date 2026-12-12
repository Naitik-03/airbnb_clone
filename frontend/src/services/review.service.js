import api from './api';

export const reviewService = {
  async createReview(reviewData) {
    const response = await api.post('/reviews', reviewData);
    return response.data?.data?.review;
  },

  async getPropertyReviews(propertyId, page = 1, limit = 20) {
    const response = await api.get(`/reviews/property/${propertyId}`, {
      params: { page, limit }
    });
    return response.data?.data || { reviews: [] };
  },

  async getMyReviews(role = 'all') {
    const response = await api.get('/reviews/me', { params: { role } });
    return response.data?.data?.reviews || [];
  },

  async respondToReview(reviewId, responseText) {
    const response = await api.post(`/reviews/${reviewId}/respond`, {
      response_text: responseText
    });
    return response.data?.data?.review;
  }
};
