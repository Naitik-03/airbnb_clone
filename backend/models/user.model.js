const pool = require('../config/db');

async function createUser({
  firstName,
  lastName,
  email,
  phone = null,
  passwordHash,
  avatarUrl = null,
  dateOfBirth = null,
  gender = null,
  role = 'guest',
  createdBy = null
}) {
  const [result] = await pool.query(
    'CALL sp_user_create(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      firstName,
      lastName,
      email,
      phone,
      passwordHash,
      avatarUrl,
      dateOfBirth,
      gender,
      role,
      createdBy
    ]
  );
  return result[0]?.[0] || null;
}

async function getUserByEmail({ email }) {
  const [result] = await pool.query('CALL sp_user_get_by_email(?)', [email]);
  return result[0]?.[0] || null;
}

async function getUserByPhone({ phone }) {
  const [result] = await pool.query('CALL sp_user_get_by_phone(?)', [phone]);
  return result[0]?.[0] || null;
}

async function getUserById({ userId }) {
  const [result] = await pool.query('CALL sp_user_get_by_id(?)', [userId]);
  return result[0]?.[0] || null;
}

async function updateProfile({
  userId,
  firstName = null,
  lastName = null,
  phone = null,
  dateOfBirth = null,
  gender = null,
  about = null,
  address = null,
  city = null,
  state = null,
  country = null,
  updatedBy
}) {
  const [result] = await pool.query(
    'CALL sp_user_update_profile(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      userId,
      firstName,
      lastName,
      phone,
      dateOfBirth,
      gender,
      about,
      address,
      city,
      state,
      country,
      updatedBy
    ]
  );
  return result[0]?.[0] || null;
}

async function updatePassword({ userId, passwordHash, updatedBy }) {
  const [result] = await pool.query(
    'CALL sp_user_update_password(?, ?, ?)',
    [userId, passwordHash, updatedBy]
  );
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function updateAvatar({ userId, avatarUrl, updatedBy }) {
  const [result] = await pool.query(
    'CALL sp_user_update_avatar(?, ?, ?)',
    [userId, avatarUrl, updatedBy]
  );
  return result[0]?.[0] || null;
}

async function setUserHost({ userId, updatedBy }) {
  const [result] = await pool.query(
    'CALL sp_user_set_host(?, ?)',
    [userId, updatedBy]
  );
  return result[0]?.[0] || null;
}

async function softDeleteUser({ userId, updatedBy }) {
  const [result] = await pool.query(
    'CALL sp_user_soft_delete(?, ?)',
    [userId, updatedBy]
  );
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

module.exports = {
  createUser,
  getUserByEmail,
  getUserByPhone,
  getUserById,
  updateProfile,
  updatePassword,
  updateAvatar,
  setUserHost,
  softDeleteUser
};
