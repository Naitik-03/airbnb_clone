import api from './api';

export const messageService = {
  async getOrCreateConversation({ propertyId, hostId, bookingId, initialMessage }) {
    const response = await api.post('/messages/conversations', {
      property_id: propertyId,
      host_id: hostId,
      booking_id: bookingId,
      initial_message: initialMessage
    });
    return response.data?.data?.conversation;
  },

  async getMyConversations() {
    const response = await api.get('/messages/conversations');
    return response.data?.data?.conversations || [];
  },

  async getMessages(conversationId, page = 1, limit = 50) {
    const response = await api.get(`/messages/conversations/${conversationId}`, {
      params: { page, limit }
    });
    return response.data?.data?.messages || [];
  },

  async sendMessage(conversationId, messageText, messageType = 'text') {
    const response = await api.post(`/messages/conversations/${conversationId}`, {
      message_text: messageText,
      message_type: messageType
    });
    return response.data?.data?.message;
  },

  async markAsRead(conversationId) {
    const response = await api.put(`/messages/conversations/${conversationId}/read`);
    return response.data?.data?.marked_read_count || 0;
  },

  async getUnreadCount() {
    const response = await api.get('/messages/unread-count');
    return response.data?.data?.unread_count || 0;
  }
};
