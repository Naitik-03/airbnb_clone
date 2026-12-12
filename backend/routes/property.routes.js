const express = require('express');
const router = express.Router();
const propertyController = require('../controllers/property.controller');
const { protect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

// Image upload endpoint
router.post('/upload-photos', protect, upload.array('photos', 20), propertyController.uploadPhotos);

// Host listings
router.get('/host/my-listings', protect, propertyController.getMyListings);

// CRUD & Detail endpoints
router.post('/', protect, propertyController.create);
router.get('/:id/detail', propertyController.getFullDetail);
router.get('/:id/availability', propertyController.getAvailability);
router.post('/:id/calculate-price', propertyController.calculatePrice);
router.get('/:id/reviews', propertyController.getReviews);
router.get('/:id', propertyController.getById);
router.put('/:id', protect, propertyController.update);
router.delete('/:id', protect, propertyController.softDelete);

// Image management
router.post('/:id/images', protect, propertyController.addImage);
router.delete('/images/:imageId', protect, propertyController.removeImage);

module.exports = router;
