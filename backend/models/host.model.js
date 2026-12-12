const pool = require('../config/db');

async function getDashboardStats(hostId) {
  const [result] = await pool.query('CALL sp_host_dashboard_stats(?)', [hostId]);
  const stats = result[0]?.[0] || {
    total_earnings: 0,
    pending_payout: 0,
    total_bookings: 0,
    active_reservations: 0,
    pending_reservations: 0,
    total_listings: 0,
    active_listings: 0,
    avg_rating: 5.0,
    total_reviews: 0,
    total_views: 0
  };
  const upcomingActionItems = result[1] || [];

  return {
    stats,
    upcomingActionItems
  };
}

async function getEarningsSummary(hostId, year) {
  const [result] = await pool.query('CALL sp_host_earnings_summary(?, ?)', [
    hostId,
    year || null
  ]);
  return result[0] || [];
}

async function getReservations(hostId, status = 'all') {
  const [result] = await pool.query('CALL sp_host_reservations_list(?, ?)', [
    hostId,
    status || 'all'
  ]);
  return result[0] || [];
}

async function getCalendarData(propertyId, hostId, startDate, endDate) {
  const [result] = await pool.query('CALL sp_host_calendar_data(?, ?, ?, ?)', [
    propertyId,
    hostId,
    startDate,
    endDate
  ]);

  return {
    property: result[0]?.[0] || null,
    overrides: result[1] || [],
    bookings: result[2] || []
  };
}

async function getPayoutHistory(hostId, limit = 50, offset = 0) {
  const [result] = await pool.query('CALL sp_host_payout_history(?, ?, ?)', [
    hostId,
    limit,
    offset
  ]);

  return {
    summary: result[0]?.[0] || {
      total_paid_out: 0,
      upcoming_payout: 0,
      total_payout_bookings: 0
    },
    payouts: result[1] || []
  };
}

async function togglePropertyStatus(propertyId, hostId, isActive, updatedBy) {
  const [result] = await pool.query('CALL sp_property_toggle_active(?, ?, ?, ?)', [
    propertyId,
    hostId,
    isActive ? 1 : 0,
    updatedBy
  ]);
  return result[0]?.[0] || null;
}

async function setDateAvailability(propertyId, date, isAvailable, customPrice, updatedBy) {
  const [result] = await pool.query('CALL sp_property_availability_set(?, ?, ?, ?, ?)', [
    propertyId,
    date,
    isAvailable !== undefined && isAvailable !== null ? (isAvailable ? 1 : 0) : null,
    customPrice !== undefined && customPrice !== null ? customPrice : null,
    updatedBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function updateReservationStatus(bookingId, bookingStatus, paymentStatus, updatedBy) {
  const [result] = await pool.query('CALL sp_booking_update_status(?, ?, ?, ?)', [
    bookingId,
    bookingStatus,
    paymentStatus,
    updatedBy
  ]);
  return result[0]?.[0] || null;
}

module.exports = {
  getDashboardStats,
  getEarningsSummary,
  getReservations,
  getCalendarData,
  getPayoutHistory,
  togglePropertyStatus,
  setDateAvailability,
  updateReservationStatus
};
