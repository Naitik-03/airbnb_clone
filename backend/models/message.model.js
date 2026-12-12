const pool = require('../config/db');

async function createMessage({
  conversationId,
  senderId,
  messageText,
  messageType = 'text',
  createdBy
}) {
  const [result] = await pool.query('CALL sp_message_create(?, ?, ?, ?, ?)', [
    conversationId,
    senderId,
    messageText,
    messageType,
    createdBy
  ]);
  return result[0]?.[0] || null;
}

async function listByConversation(conversationId, limit = 50, offset = 0) {
  const [result] = await pool.query('CALL sp_message_list_by_conversation(?, ?, ?)', [
    conversationId,
    limit,
    offset
  ]);
  return result[0] || [];
}

async function markRead(conversationId, userId) {
  const [result] = await pool.query('CALL sp_message_mark_read(?, ?)', [
    conversationId,
    userId
  ]);
  return result[0]?.[0]?.marked_read_count || 0;
}

async function getUnreadCount(userId) {
  const [result] = await pool.query('CALL sp_message_unread_count(?)', [userId]);
  return result[0]?.[0]?.unread_count || 0;
}

module.exports = {
  createMessage,
  listByConversation,
  markRead,
  getUnreadCount
};
