const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const hostController = require('../controllers/host.controller');

// All host endpoints require authentication
router.use(protect);

router.get('/stats', hostController.getDashboardStats);
router.get('/earnings', hostController.getEarningsSummary);
router.get('/reservations', hostController.getReservations);
router.put('/reservations/:bookingId/status', hostController.updateReservationStatus);
router.get('/calendar/:propertyId', hostController.getCalendarData);
router.post('/calendar/:propertyId/override', hostController.setDateOverride);
router.post('/calendar/:propertyId/batch-override', hostController.setBatchDateOverride);
router.get('/payouts', hostController.getPayoutHistory);
router.put('/listings/:propertyId/status', hostController.toggleListingStatus);

module.exports = router;
