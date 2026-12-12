const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middlewares/auth');
const adminController = require('../controllers/admin.controller');

// Enforce authentication & admin role on all routes
router.use(protect);
router.use(authorize('admin'));

// Dashboard Stats
router.get('/stats', adminController.getDashboardStats);

// User Management
router.get('/users', adminController.listUsers);
router.put('/users/:id/role', adminController.updateUserRole);
router.put('/users/:id/status', adminController.toggleUserStatus);

// Listing Management
router.get('/listings', adminController.listListings);
router.put('/listings/:id/approve', adminController.approveListing);
router.put('/listings/:id/feature', adminController.toggleFeaturedListing);

// Booking Management
router.get('/bookings', adminController.listBookings);
router.put('/bookings/:id/cancel', adminController.cancelBooking);

// Review Moderation
router.get('/reviews', adminController.listReviews);
router.put('/reviews/:id/moderate', adminController.moderateReview);

// Category Management
router.get('/categories', adminController.listCategories);
router.post('/categories', adminController.createCategory);
router.put('/categories/:id', adminController.updateCategory);

// Amenity Management
router.get('/amenities', adminController.listAmenities);
router.post('/amenities', adminController.createAmenity);
router.put('/amenities/:id', adminController.updateAmenity);

// Content Management: Pages & Banners
router.get('/pages', adminController.listPages);
router.put('/pages/:slug', adminController.updatePage);
router.get('/banners', adminController.listBanners);
router.post('/banners', adminController.createBanner);
router.put('/banners/:id', adminController.updateBanner);
router.put('/banners/:id/toggle', adminController.toggleBanner);

// Site Settings
router.get('/settings', adminController.getSettings);
router.put('/settings/:key', adminController.updateSetting);

// Analytics Reports
router.get('/reports', adminController.getReports);

module.exports = router;
