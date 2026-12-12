import api from './api';

export const hostService = {
  async getStats() {
    const response = await api.get('/host/stats');
    return response.data?.data;
  },

  async getEarnings(year) {
    const response = await api.get('/host/earnings', {
      params: year ? { year } : {}
    });
    return response.data?.data;
  },

  async getReservations(status = 'all') {
    const response = await api.get('/host/reservations', {
      params: { status }
    });
    return response.data?.data?.reservations || [];
  },

  async getCalendar(propertyId, startDate, endDate) {
    const response = await api.get(`/host/calendar/${propertyId}`, {
      params: { startDate, endDate }
    });
    return response.data?.data;
  },

  async setCalendarOverride(propertyId, payload) {
    const response = await api.post(`/host/calendar/${propertyId}/override`, payload);
    return response.data?.data;
  },

  async setBatchCalendarOverride(propertyId, payload) {
    const response = await api.post(`/host/calendar/${propertyId}/batch-override`, payload);
    return response.data?.data;
  },

  async getPayouts(limit = 50, offset = 0) {
    const response = await api.get('/host/payouts', {
      params: { limit, offset }
    });
    return response.data?.data;
  },

  async toggleListingStatus(propertyId, isActive) {
    const response = await api.put(`/host/listings/${propertyId}/status`, {
      is_active: isActive
    });
    return response.data?.data;
  },

  async updateReservationStatus(bookingId, status, reason) {
    const response = await api.put(`/host/reservations/${bookingId}/status`, {
      status,
      reason
    });
    return response.data?.data;
  },

  async getMyListings() {
    const response = await api.get('/properties/host/my-listings');
    return response.data?.data?.properties || [];
  },

  async updateListing(propertyId, data) {
    const response = await api.put(`/properties/${propertyId}`, data);
    return response.data?.data?.property;
  }
};
