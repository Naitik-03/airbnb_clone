const pool = require('../config/db');

async function createConversation({
  guestId,
  hostId,
  propertyId = null,
  bookingId = null,
  createdBy
}) {
  const [result] = await pool.query('CALL sp_conversation_create(?, ?, ?, ?, ?)', [
    guestId,
    hostId,
    propertyId,
    bookingId,
    createdBy
  ]);
  return result[0]?.[0] || null;
}

async function listByUser(userId) {
  const [result] = await pool.query('CALL sp_conversation_list_by_user(?)', [userId]);
  return result[0] || [];
}

module.exports = {
  createConversation,
  listByUser
};
