const asyncHandler = require('../middlewares/asyncHandler');
const reviewModel = require('../models/review.model');
const propertyModel = require('../models/property.model');
const bookingModel = require('../models/booking.model');
const { toISTString } = require('../utils/formatters');

function formatReview(review) {
  if (!review) return null;
  return {
    ...review,
    created_at: toISTString(review.created_at),
    updated_at: toISTString(review.updated_at),
    ...(review.host_response_date && { host_response_date: toISTString(review.host_response_date) })
  };
}

/**
 * @route   POST /api/reviews
 * @desc    Submit a review for a completed stay
 * @access  Private (Guests)
 */
const createReview = asyncHandler(async (req, res) => {
  const {
    property_id,
    booking_id,
    overall_rating,
    cleanliness_rating = 5,
    accuracy_rating = 5,
    communication_rating = 5,
    location_rating = 5,
    check_in_rating = 5,
    value_rating = 5,
    review_text,
    private_feedback
  } = req.body;

  if (!property_id || !review_text || !overall_rating) {
    return res.status(400).json({
      success: false,
      message: 'property_id, overall_rating, and review_text are required.',
      code: 'MISSING_REVIEW_FIELDS'
    });
  }

  // Verify property
  const property = await propertyModel.getPropertyById(property_id);
  if (!property) {
    return res.status(404).json({
      success: false,
      message: 'Property not found.',
      code: 'PROPERTY_NOT_FOUND'
    });
  }

  // If booking_id provided, verify booking belongs to user
  if (booking_id) {
    const booking = await bookingModel.getBookingById(booking_id);
    if (!booking || Number(booking.guest_id) !== Number(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Invalid booking for review submission.',
        code: 'INVALID_BOOKING'
      });
    }
  }

  const review = await reviewModel.createReview({
    bookingId: booking_id || null,
    propertyId: property_id,
    reviewerId: req.user.id,
    revieweeId: property.host_id,
    reviewType: 'guest_to_property',
    overallRating: parseFloat(overall_rating),
    cleanlinessRating: parseInt(cleanliness_rating, 10),
    accuracyRating: parseInt(accuracy_rating, 10),
    communicationRating: parseInt(communication_rating, 10),
    locationRating: parseInt(location_rating, 10),
    checkInRating: parseInt(check_in_rating, 10),
    valueRating: parseInt(value_rating, 10),
    reviewText: review_text.trim(),
    privateFeedback: private_feedback ? private_feedback.trim() : null,
    createdBy: req.user.id
  });

  res.status(201).json({
    success: true,
    data: {
      review: formatReview(review)
    }
  });
});

/**
 * @route   GET /api/reviews/property/:propertyId
 * @desc    Get paginated reviews for a property
 * @access  Public
 */
const getPropertyReviews = asyncHandler(async (req, res) => {
  const propertyId = Number(req.params.propertyId);
  const { page = 1, limit = 20 } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const offset = (pageNum - 1) * limitNum;

  const reviews = await reviewModel.getByProperty(propertyId, limitNum, offset);

  res.status(200).json({
    success: true,
    data: {
      reviews: reviews.map(formatReview),
      page: pageNum,
      limit: limitNum
    }
  });
});

/**
 * @route   GET /api/reviews/me
 * @desc    Get reviews written or received by logged-in user
 * @access  Private
 */
const getMyReviews = asyncHandler(async (req, res) => {
  const { role = 'all' } = req.query;
  const reviews = await reviewModel.getByUser(req.user.id, role);

  res.status(200).json({
    success: true,
    data: {
      reviews: reviews.map(formatReview)
    }
  });
});

/**
 * @route   POST /api/reviews/:id/respond
 * @desc    Host writes a public response to a review
 * @access  Private (Host only)
 */
const respondToReview = asyncHandler(async (req, res) => {
  const reviewId = Number(req.params.id);
  const { response_text } = req.body;

  if (!response_text || !response_text.trim()) {
    return res.status(400).json({
      success: false,
      message: 'response_text is required.',
      code: 'RESPONSE_TEXT_REQUIRED'
    });
  }

  const updatedReview = await reviewModel.respondToReview(
    reviewId,
    req.user.id,
    response_text.trim()
  );

  res.status(200).json({
    success: true,
    data: {
      review: formatReview(updatedReview),
      message: 'Response posted successfully.'
    }
  });
});

module.exports = {
  createReview,
  getPropertyReviews,
  getMyReviews,
  respondToReview
};
