const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { protect } = require('../middlewares/auth');

router.post('/', protect, bookingController.createBooking);
router.get('/my-trips', protect, bookingController.getMyTrips);
router.get('/host/reservations', protect, bookingController.getHostReservations);
router.get('/:id', protect, bookingController.getBooking);
router.post('/:id/cancel', protect, bookingController.cancelBooking);
router.put('/:id/confirm', protect, bookingController.confirmBooking);

module.exports = router;
