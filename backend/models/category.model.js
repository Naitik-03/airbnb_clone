const pool = require('../config/db');

async function getActiveCategories() {
  const [result] = await pool.query('CALL sp_category_list_active()');
  return result[0] || [];
}

module.exports = {
  getActiveCategories
};
