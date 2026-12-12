const pool = require('../config/db');

async function createWishlist({ userId, name, privacy = 'private', createdBy }) {
  const [result] = await pool.query('CALL sp_wishlist_create(?, ?, ?, ?)', [
    userId,
    name,
    privacy,
    createdBy
  ]);
  return result[0]?.[0] || null;
}

async function listByUser(userId) {
  const [result] = await pool.query('CALL sp_wishlist_list_by_user(?)', [userId]);
  return result[0] || [];
}

async function getById(wishlistId, userId) {
  const [result] = await pool.query('CALL sp_wishlist_get_by_id(?, ?)', [wishlistId, userId]);
  const wishlist = result[0]?.[0] || null;
  if (!wishlist) return null;

  return {
    ...wishlist,
    properties: result[1] || []
  };
}

async function addItem(wishlistId, propertyId, createdBy) {
  const [result] = await pool.query('CALL sp_wishlist_item_add(?, ?, ?)', [
    wishlistId,
    propertyId,
    createdBy
  ]);
  return result[0]?.[0] || null;
}

async function removeItem(wishlistId, propertyId, updatedBy) {
  const [result] = await pool.query('CALL sp_wishlist_item_remove(?, ?, ?)', [
    wishlistId,
    propertyId,
    updatedBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function deleteWishlist(wishlistId, userId, updatedBy) {
  const [result] = await pool.query('CALL sp_wishlist_delete(?, ?, ?)', [
    wishlistId,
    userId,
    updatedBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function checkProperty(userId, propertyId) {
  const [result] = await pool.query('CALL sp_wishlist_check_property(?, ?)', [userId, propertyId]);
  return result[0] || [];
}

module.exports = {
  createWishlist,
  listByUser,
  getById,
  addItem,
  removeItem,
  deleteWishlist,
  checkProperty
};
