const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const { protect } = require('../middlewares/auth');

router.post('/', protect, reviewController.createReview);
router.get('/property/:propertyId', reviewController.getPropertyReviews);
router.get('/me', protect, reviewController.getMyReviews);
router.post('/:id/respond', protect, reviewController.respondToReview);

module.exports = router;
