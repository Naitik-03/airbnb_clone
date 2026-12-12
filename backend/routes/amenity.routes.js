const express = require('express');
const router = express.Router();
const amenityController = require('../controllers/amenity.controller');

router.get('/', amenityController.getAmenities);

module.exports = router;
