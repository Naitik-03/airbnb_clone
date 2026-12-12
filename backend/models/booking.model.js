const pool = require('../config/db');

async function createBooking({
  bookingCode,
  propertyId,
  guestId,
  hostId,
  checkInDate,
  checkOutDate,
  numGuests,
  numAdults,
  numChildren,
  numInfants,
  numPets,
  numNights,
  pricePerNight,
  subtotal,
  cleaningFee,
  serviceFee,
  taxes,
  discountAmount,
  totalAmount,
  currency = 'INR',
  bookingStatus = 'confirmed',
  paymentStatus = 'paid',
  paymentMethod = 'card',
  guestMessage = null,
  createdBy
}) {
  const [result] = await pool.query(
    'CALL sp_booking_create(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      bookingCode,
      propertyId,
      guestId,
      hostId,
      checkInDate,
      checkOutDate,
      numGuests,
      numAdults,
      numChildren,
      numInfants,
      numPets,
      numNights,
      pricePerNight,
      subtotal,
      cleaningFee,
      serviceFee,
      taxes,
      discountAmount,
      totalAmount,
      currency,
      bookingStatus,
      paymentStatus,
      paymentMethod,
      guestMessage,
      createdBy
    ]
  );
  return result[0]?.[0] || null;
}

async function getBookingById(bookingId) {
  const [result] = await pool.query('CALL sp_booking_get_by_id(?)', [bookingId]);
  return result[0]?.[0] || null;
}

async function listByGuest(guestId, filter = 'all') {
  const [result] = await pool.query('CALL sp_booking_list_by_guest(?, ?)', [guestId, filter]);
  return result[0] || [];
}

async function listByHost(hostId, filter = 'all') {
  const [result] = await pool.query('CALL sp_booking_list_by_host(?, ?)', [hostId, filter]);
  return result[0] || [];
}

async function updateStatus(bookingId, bookingStatus, paymentStatus, updatedBy) {
  const [result] = await pool.query('CALL sp_booking_update_status(?, ?, ?, ?)', [
    bookingId,
    bookingStatus,
    paymentStatus,
    updatedBy
  ]);
  return result[0]?.[0] || null;
}

async function cancelBooking(bookingId, cancelledBy, cancellationReason = null) {
  const [result] = await pool.query('CALL sp_booking_cancel(?, ?, ?)', [
    bookingId,
    cancelledBy,
    cancellationReason
  ]);
  return result[0]?.[0] || null;
}

module.exports = {
  createBooking,
  getBookingById,
  listByGuest,
  listByHost,
  updateStatus,
  cancelBooking
};
