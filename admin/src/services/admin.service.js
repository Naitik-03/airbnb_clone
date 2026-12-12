import api from './api';

const adminService = {
  // Auth endpoints
  async login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },

  async getMe() {
    const res = await api.get('/auth/me');
    return res.data;
  },

  // Dashboard Overview
  async getDashboardStats() {
    const res = await api.get('/admin/stats');
    return res.data;
  },

  // User Management
  async getUsers(params = {}) {
    const res = await api.get('/admin/users', { params });
    return res.data;
  },

  async updateUserRole(userId, role) {
    const res = await api.put(`/admin/users/${userId}/role`, { role });
    return res.data;
  },

  async toggleUserStatus(userId, status_flag) {
    const res = await api.put(`/admin/users/${userId}/status`, { status_flag });
    return res.data;
  },

  // Listing Management
  async getListings(params = {}) {
    const res = await api.get('/admin/listings', { params });
    return res.data;
  },

  async approveListing(listingId, status, rejection_reason = null) {
    const res = await api.put(`/admin/listings/${listingId}/approve`, {
      status,
      rejection_reason
    });
    return res.data;
  },

  async toggleFeaturedListing(listingId, is_featured) {
    const res = await api.put(`/admin/listings/${listingId}/feature`, {
      is_featured
    });
    return res.data;
  },

  // Booking Management
  async getBookings(params = {}) {
    const res = await api.get('/admin/bookings', { params });
    return res.data;
  },

  async cancelBooking(bookingId, cancellation_reason = null) {
    const res = await api.put(`/admin/bookings/${bookingId}/cancel`, {
      cancellation_reason
    });
    return res.data;
  },

  // Review Moderation
  async getReviews(params = {}) {
    const res = await api.get('/admin/reviews', { params });
    return res.data;
  },

  async moderateReview(reviewId, status_flag, notes = null) {
    const res = await api.put(`/admin/reviews/${reviewId}/moderate`, {
      status_flag,
      notes
    });
    return res.data;
  },

  // Category Management
  async getCategories(params = {}) {
    const res = await api.get('/admin/categories', { params });
    return res.data;
  },

  async createCategory(data) {
    const res = await api.post('/admin/categories', data);
    return res.data;
  },

  async updateCategory(categoryId, data) {
    const res = await api.put(`/admin/categories/${categoryId}`, data);
    return res.data;
  },

  // Amenity Management
  async getAmenities(params = {}) {
    const res = await api.get('/admin/amenities', { params });
    return res.data;
  },

  async createAmenity(data) {
    const res = await api.post('/admin/amenities', data);
    return res.data;
  },

  async updateAmenity(amenityId, data) {
    const res = await api.put(`/admin/amenities/${amenityId}`, data);
    return res.data;
  },

  // Content Management: Pages & Banners
  async getPages() {
    const res = await api.get('/admin/pages');
    return res.data;
  },

  async updatePage(slug, data) {
    const res = await api.put(`/admin/pages/${slug}`, data);
    return res.data;
  },

  async getBanners() {
    const res = await api.get('/admin/banners');
    return res.data;
  },

  async createBanner(data) {
    const res = await api.post('/admin/banners', data);
    return res.data;
  },

  async updateBanner(bannerId, data) {
    const res = await api.put(`/admin/banners/${bannerId}`, data);
    return res.data;
  },

  async toggleBanner(bannerId, is_active) {
    const res = await api.put(`/admin/banners/${bannerId}/toggle`, {
      is_active
    });
    return res.data;
  },

  // Platform Settings
  async getSettings() {
    const res = await api.get('/admin/settings');
    return res.data;
  },

  async updateSetting(key, setting_value, description = null) {
    const res = await api.put(`/admin/settings/${key}`, {
      setting_value,
      description
    });
    return res.data;
  },

  // Analytics Reports
  async getReports(params = {}) {
    const res = await api.get('/admin/reports', { params });
    return res.data;
  }
};

export default adminService;
