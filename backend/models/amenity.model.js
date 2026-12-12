const pool = require('../config/db');

async function getActiveAmenities() {
  const [result] = await pool.query('CALL sp_amenity_list_active()');
  return result[0] || [];
}

module.exports = {
  getActiveAmenities
};
