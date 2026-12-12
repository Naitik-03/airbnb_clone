import api from './api';

export const bookingService = {
  async createBooking(bookingData) {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  },

  async getBooking(id) {
    const response = await api.get(`/bookings/${id}`);
    return response.data?.data?.booking;
  },

  async getMyTrips(filter = 'all') {
    const response = await api.get('/bookings/my-trips', { params: { filter } });
    return response.data?.data?.trips || [];
  },

  async getHostReservations(filter = 'all') {
    const response = await api.get('/bookings/host/reservations', { params: { filter } });
    return response.data?.data?.reservations || [];
  },

  async cancelBooking(id, reason) {
    const response = await api.post(`/bookings/${id}/cancel`, { reason });
    return response.data;
  },

  async confirmBooking(id) {
    const response = await api.put(`/bookings/${id}/confirm`);
    return response.data;
  }
};
