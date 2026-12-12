const crypto = require('crypto');

/**
 * Generate a unique Airbnb booking code in the format "AB-XXXXXX"
 * e.g., "AB-M4R7T9"
 */
function generateBookingCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Exclude similar looking characters (I, O, 0, 1)
  let code = 'AB-';
  const randomBytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    code += chars[randomBytes[i] % chars.length];
  }
  return code;
}

/**
 * Generate a simulated payment transaction ID
 * e.g., "TXN-20261117-9F83A2"
 */
function generateTransactionId() {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `TXN-${dateStr}-${randomHex}`;
}

module.exports = {
  generateBookingCode,
  generateTransactionId
};
