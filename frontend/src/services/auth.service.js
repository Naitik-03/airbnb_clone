import api from './api';

export const authService = {
  async register(userData) {
    const response = await api.post('/auth/register', userData);
    if (response.data?.token) {
      localStorage.setItem('airbnb_token', response.data.token);
    }
    return response.data;
  },

  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    if (response.data?.token) {
      localStorage.setItem('airbnb_token', response.data.token);
    }
    return response.data;
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('airbnb_token');
    }
  },

  async getMe() {
    const response = await api.get('/auth/me');
    return response.data?.user;
  },

  async getProfile() {
    const response = await api.get('/users/profile');
    return response.data?.user;
  },

  async updateProfile(profileData) {
    const response = await api.put('/users/profile', profileData);
    return response.data?.user;
  },

  async updatePassword(passwordData) {
    const response = await api.put('/users/password', passwordData);
    return response.data;
  },

  async updateAvatar(avatarUrl) {
    const response = await api.put('/users/avatar', { avatar_url: avatarUrl });
    return response.data?.user;
  },

  async becomeHost() {
    const response = await api.post('/users/become-host');
    return response.data;
  },

  async deleteAccount() {
    const response = await api.delete('/users/account');
    localStorage.removeItem('airbnb_token');
    return response.data;
  },
};
