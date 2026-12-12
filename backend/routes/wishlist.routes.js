const express = require('express');
const router = express.Router();
const wishlistController = require('../controllers/wishlist.controller');
const { protect } = require('../middlewares/auth');

router.post('/', protect, wishlistController.createWishlist);
router.get('/', protect, wishlistController.getMyWishlists);
router.get('/check/:propertyId', protect, wishlistController.checkProperty);
router.get('/:id', protect, wishlistController.getWishlist);
router.post('/:id/items', protect, wishlistController.addItem);
router.delete('/:id/items/:propertyId', protect, wishlistController.removeItem);
router.delete('/:id', protect, wishlistController.deleteWishlist);

module.exports = router;
