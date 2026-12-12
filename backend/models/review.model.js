const pool = require('../config/db');

async function createReview({
  bookingId = null,
  propertyId,
  reviewerId,
  revieweeId = null,
  reviewType = 'guest_to_property',
  overallRating,
  cleanlinessRating = 5,
  accuracyRating = 5,
  communicationRating = 5,
  locationRating = 5,
  checkInRating = 5,
  valueRating = 5,
  reviewText,
  privateFeedback = null,
  createdBy
}) {
  const [result] = await pool.query(
    'CALL sp_review_create(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      bookingId,
      propertyId,
      reviewerId,
      revieweeId,
      reviewType,
      overallRating,
      cleanlinessRating,
      accuracyRating,
      communicationRating,
      locationRating,
      checkInRating,
      valueRating,
      reviewText,
      privateFeedback,
      createdBy
    ]
  );
  return result[0]?.[0] || null;
}

async function getByProperty(propertyId, limit = 20, offset = 0) {
  const [result] = await pool.query('CALL sp_review_get_by_property(?, ?, ?)', [
    propertyId,
    limit,
    offset
  ]);
  return result[0] || [];
}

async function getByUser(userId, role = 'all') {
  const [result] = await pool.query('CALL sp_review_get_by_user(?, ?)', [userId, role]);
  return result[0] || [];
}

async function respondToReview(reviewId, hostId, responseText) {
  const [result] = await pool.query('CALL sp_review_respond(?, ?, ?)', [
    reviewId,
    hostId,
    responseText
  ]);
  return result[0]?.[0] || null;
}

async function publishPair(bookingId) {
  const [result] = await pool.query('CALL sp_review_publish_pair(?)', [bookingId]);
  return result[0] || [];
}

module.exports = {
  createReview,
  getByProperty,
  getByUser,
  respondToReview,
  publishPair
};
