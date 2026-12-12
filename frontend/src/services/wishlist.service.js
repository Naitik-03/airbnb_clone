import api from './api';

export const wishlistService = {
  async createWishlist(name, propertyId = null, privacy = 'private') {
    const response = await api.post('/wishlists', {
      name,
      privacy,
      property_id: propertyId
    });
    return response.data?.data?.wishlist;
  },

  async getMyWishlists() {
    const response = await api.get('/wishlists');
    return response.data?.data?.wishlists || [];
  },

  async getWishlist(id) {
    const response = await api.get(`/wishlists/${id}`);
    return response.data?.data?.wishlist;
  },

  async addItem(wishlistId, propertyId) {
    const response = await api.post(`/wishlists/${wishlistId}/items`, {
      property_id: propertyId
    });
    return response.data?.data;
  },

  async removeItem(wishlistId, propertyId) {
    const response = await api.delete(`/wishlists/${wishlistId}/items/${propertyId}`);
    return response.data?.data;
  },

  async deleteWishlist(id) {
    const response = await api.delete(`/wishlists/${id}`);
    return response.data?.data;
  },

  async checkProperty(propertyId) {
    const response = await api.get(`/wishlists/check/${propertyId}`);
    return response.data?.data || { is_saved: false, wishlists: [] };
  }
};
