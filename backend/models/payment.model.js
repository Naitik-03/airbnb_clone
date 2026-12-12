const pool = require('../config/db');

async function createPayment({
  bookingId,
  userId,
  amount,
  paymentMethod = 'card',
  paymentGateway = 'simulated',
  transactionId,
  paymentStatus = 'success',
  createdBy
}) {
  const [result] = await pool.query(
    'CALL sp_payment_create(?, ?, ?, ?, ?, ?, ?, ?)',
    [
      bookingId,
      userId,
      amount,
      paymentMethod,
      paymentGateway,
      transactionId,
      paymentStatus,
      createdBy
    ]
  );
  return result[0]?.[0] || null;
}

async function getPaymentByBooking(bookingId) {
  const [result] = await pool.query('CALL sp_payment_get_by_booking(?)', [bookingId]);
  return result[0] || [];
}

module.exports = {
  createPayment,
  getPaymentByBooking
};
