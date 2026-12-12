const pool = require('../config/db');

async function getDashboardStats() {
  const [result] = await pool.query('CALL sp_admin_dashboard_stats()');
  return result[0]?.[0] || null;
}

async function listUsers({ search = '', role = null, status_flag = null, limit = 20, offset = 0 }) {
  const [result] = await pool.query('CALL sp_admin_user_list(?, ?, ?, ?, ?)', [
    search,
    role,
    status_flag,
    limit,
    offset
  ]);
  return {
    total_count: result[0]?.[0]?.total_count || 0,
    users: result[1] || []
  };
}

async function updateUserRole(userId, role, updatedBy) {
  const [result] = await pool.query('CALL sp_admin_user_update_role(?, ?, ?)', [
    userId,
    role,
    updatedBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function toggleUserStatus(userId, statusFlag, updatedBy) {
  const [result] = await pool.query('CALL sp_admin_user_toggle_status(?, ?, ?)', [
    userId,
    statusFlag,
    updatedBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function listListings({ search = '', status_flag = null, is_approved = null, is_featured = null, limit = 20, offset = 0 }) {
  const [result] = await pool.query('CALL sp_admin_listing_list(?, ?, ?, ?, ?, ?)', [
    search,
    status_flag,
    is_approved,
    is_featured,
    limit,
    offset
  ]);
  return {
    total_count: result[0]?.[0]?.total_count || 0,
    listings: result[1] || []
  };
}

async function approveListing(propertyId, isApproved, updatedBy) {
  const [result] = await pool.query('CALL sp_admin_listing_approve(?, ?, ?)', [
    propertyId,
    isApproved ? 1 : 0,
    updatedBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function toggleFeaturedListing(propertyId, isFeatured, updatedBy) {
  const [result] = await pool.query('CALL sp_admin_listing_toggle_featured(?, ?, ?)', [
    propertyId,
    isFeatured ? 1 : 0,
    updatedBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function listBookings({ search = '', booking_status = null, payment_status = null, limit = 20, offset = 0 }) {
  const [result] = await pool.query('CALL sp_admin_booking_list(?, ?, ?, ?, ?)', [
    search,
    booking_status,
    payment_status,
    limit,
    offset
  ]);
  return {
    total_count: result[0]?.[0]?.total_count || 0,
    bookings: result[1] || []
  };
}

async function cancelBooking(bookingId, reason, adminId) {
  const [result] = await pool.query('CALL sp_admin_booking_cancel(?, ?, ?)', [
    bookingId,
    reason,
    adminId
  ]);
  return result[0]?.[0] || null;
}

async function listReviews({ search = '', status_flag = null, limit = 20, offset = 0 }) {
  const [result] = await pool.query('CALL sp_admin_review_list(?, ?, ?, ?)', [
    search,
    status_flag,
    limit,
    offset
  ]);
  return {
    total_count: result[0]?.[0]?.total_count || 0,
    reviews: result[1] || []
  };
}

async function removeReview(reviewId, statusFlag, updatedBy) {
  const [result] = await pool.query('CALL sp_admin_review_remove(?, ?, ?)', [
    reviewId,
    statusFlag,
    updatedBy
  ]);
  return result[0]?.[0] || null;
}

async function createCategory({ name, slug, icon_url, display_order, created_by }) {
  const [result] = await pool.query('CALL sp_admin_category_create(?, ?, ?, ?, ?)', [
    name,
    slug,
    icon_url,
    display_order,
    created_by
  ]);
  return result[0]?.[0] || null;
}

async function updateCategory({ id, name, slug, icon_url, display_order, status_flag, updated_by }) {
  const [result] = await pool.query('CALL sp_admin_category_update(?, ?, ?, ?, ?, ?, ?)', [
    id,
    name,
    slug,
    icon_url,
    display_order,
    status_flag,
    updated_by
  ]);
  return result[0]?.[0] || null;
}

async function createAmenity({ name, icon_name, category_group, created_by }) {
  const [result] = await pool.query('CALL sp_admin_amenity_create(?, ?, ?, ?)', [
    name,
    icon_name,
    category_group,
    created_by
  ]);
  return result[0]?.[0] || null;
}

async function updateAmenity({ id, name, icon_name, category_group, status_flag, updated_by }) {
  const [result] = await pool.query('CALL sp_admin_amenity_update(?, ?, ?, ?, ?, ?)', [
    id,
    name,
    icon_name,
    category_group,
    status_flag,
    updated_by
  ]);
  return result[0]?.[0] || null;
}

async function getSettings(group = null) {
  const [result] = await pool.query('CALL sp_admin_settings_get(?)', [group]);
  return result[0] || [];
}

async function updateSetting(key, value, updatedBy) {
  const [result] = await pool.query('CALL sp_admin_settings_update(?, ?, ?)', [
    key,
    value,
    updatedBy
  ]);
  return result[0]?.[0] || null;
}

async function reportBookings(year) {
  const [result] = await pool.query('CALL sp_admin_report_bookings(?)', [year]);
  return result[0] || [];
}

async function reportRevenue(year) {
  const [result] = await pool.query('CALL sp_admin_report_revenue(?)', [year]);
  return result[0] || [];
}

async function reportUsers(year) {
  const [result] = await pool.query('CALL sp_admin_report_users(?)', [year]);
  return result[0] || [];
}

async function reportTopListings(limit = 10) {
  const [result] = await pool.query('CALL sp_admin_report_top_listings(?)', [limit]);
  return result[0] || [];
}

async function reportTopHosts(limit = 10) {
  const [result] = await pool.query('CALL sp_admin_report_top_hosts(?)', [limit]);
  return result[0] || [];
}

async function listCategories() {
  const [result] = await pool.query('CALL sp_admin_category_list()');
  return result[0] || [];
}

async function listAmenities() {
  const [result] = await pool.query('CALL sp_admin_amenity_list()');
  return result[0] || [];
}

async function listPages() {
  const [result] = await pool.query('CALL sp_admin_page_list()');
  return result[0] || [];
}

async function updatePage(slug, title, content, updatedBy) {
  const [result] = await pool.query('CALL sp_admin_page_update(?, ?, ?, ?)', [
    slug,
    title,
    content,
    updatedBy
  ]);
  return result[0]?.[0] || null;
}

async function listBanners() {
  const [result] = await pool.query('CALL sp_admin_banner_list()');
  return result[0] || [];
}

async function createBanner({ title, subtitle, image_url, link_url, display_order, created_by }) {
  const [result] = await pool.query('CALL sp_admin_banner_create(?, ?, ?, ?, ?, ?)', [
    title,
    subtitle,
    image_url,
    link_url,
    display_order,
    created_by
  ]);
  return result[0]?.[0] || null;
}

async function updateBanner({ id, title, subtitle, image_url, link_url, display_order, status_flag, updated_by }) {
  const [result] = await pool.query('CALL sp_admin_banner_update(?, ?, ?, ?, ?, ?, ?, ?)', [
    id,
    title,
    subtitle,
    image_url,
    link_url,
    display_order,
    status_flag,
    updated_by
  ]);
  return result[0]?.[0] || null;
}

async function toggleBanner(id, statusFlag, updatedBy) {
  const [result] = await pool.query('CALL sp_admin_banner_toggle(?, ?, ?)', [
    id,
    statusFlag,
    updatedBy
  ]);
  return result[0]?.[0] || null;
}

module.exports = {
  getDashboardStats,
  listUsers,
  updateUserRole,
  toggleUserStatus,
  listListings,
  approveListing,
  toggleFeaturedListing,
  listBookings,
  cancelBooking,
  listReviews,
  removeReview,
  listCategories,
  createCategory,
  updateCategory,
  listAmenities,
  createAmenity,
  updateAmenity,
  getSettings,
  updateSetting,
  reportBookings,
  reportRevenue,
  reportUsers,
  reportTopListings,
  reportTopHosts,
  listPages,
  updatePage,
  listBanners,
  createBanner,
  updateBanner,
  toggleBanner
};
