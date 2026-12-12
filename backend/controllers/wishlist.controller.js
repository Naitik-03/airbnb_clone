const asyncHandler = require('../middlewares/asyncHandler');
const wishlistModel = require('../models/wishlist.model');
const { toISTString } = require('../utils/formatters');

function formatWishlist(w) {
  if (!w) return null;
  return {
    ...w,
    created_at: toISTString(w.created_at),
    updated_at: toISTString(w.updated_at)
  };
}

/**
 * @route   POST /api/wishlists
 * @desc    Create a new wishlist
 * @access  Private
 */
const createWishlist = asyncHandler(async (req, res) => {
  const { name, privacy = 'private', property_id } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Wishlist name is required.',
      code: 'NAME_REQUIRED'
    });
  }

  const wishlist = await wishlistModel.createWishlist({
    userId: req.user.id,
    name: name.trim(),
    privacy,
    createdBy: req.user.id
  });

  // If a property was passed to immediately save to the new wishlist
  if (property_id) {
    await wishlistModel.addItem(wishlist.id, property_id, req.user.id);
  }

  res.status(201).json({
    success: true,
    data: {
      wishlist: formatWishlist(wishlist)
    }
  });
});

/**
 * @route   GET /api/wishlists
 * @desc    Get all wishlists for logged-in user
 * @access  Private
 */
const getMyWishlists = asyncHandler(async (req, res) => {
  const wishlists = await wishlistModel.listByUser(req.user.id);

  res.status(200).json({
    success: true,
    data: {
      wishlists: wishlists.map(formatWishlist)
    }
  });
});

/**
 * @route   GET /api/wishlists/:id
 * @desc    Get a wishlist by ID with all its saved properties
 * @access  Private
 */
const getWishlist = asyncHandler(async (req, res) => {
  const wishlistId = Number(req.params.id);
  const wishlist = await wishlistModel.getById(wishlistId, req.user.id);

  if (!wishlist) {
    return res.status(404).json({
      success: false,
      message: 'Wishlist not found.',
      code: 'WISHLIST_NOT_FOUND'
    });
  }

  res.status(200).json({
    success: true,
    data: {
      wishlist: formatWishlist(wishlist)
    }
  });
});

/**
 * @route   POST /api/wishlists/:id/items
 * @desc    Add property to wishlist
 * @access  Private
 */
const addItem = asyncHandler(async (req, res) => {
  const wishlistId = Number(req.params.id);
  const { property_id } = req.body;

  if (!property_id) {
    return res.status(400).json({
      success: false,
      message: 'property_id is required.',
      code: 'PROPERTY_ID_REQUIRED'
    });
  }

  const item = await wishlistModel.addItem(wishlistId, property_id, req.user.id);

  res.status(200).json({
    success: true,
    data: {
      item,
      message: 'Saved to wishlist!'
    }
  });
});

/**
 * @route   DELETE /api/wishlists/:id/items/:propertyId
 * @desc    Remove property from wishlist
 * @access  Private
 */
const removeItem = asyncHandler(async (req, res) => {
  const wishlistId = Number(req.params.id);
  const propertyId = Number(req.params.propertyId);

  const success = await wishlistModel.removeItem(wishlistId, propertyId, req.user.id);

  res.status(200).json({
    success: true,
    data: {
      removed: success,
      message: 'Removed from wishlist'
    }
  });
});

/**
 * @route   DELETE /api/wishlists/:id
 * @desc    Delete wishlist
 * @access  Private
 */
const deleteWishlist = asyncHandler(async (req, res) => {
  const wishlistId = Number(req.params.id);
  const success = await wishlistModel.deleteWishlist(wishlistId, req.user.id, req.user.id);

  if (!success) {
    return res.status(404).json({
      success: false,
      message: 'Wishlist not found or already deleted.',
      code: 'WISHLIST_NOT_FOUND'
    });
  }

  res.status(200).json({
    success: true,
    data: {
      message: 'Wishlist deleted successfully.'
    }
  });
});

/**
 * @route   GET /api/wishlists/check/:propertyId
 * @desc    Check which user wishlists contain this property
 * @access  Private
 */
const checkProperty = asyncHandler(async (req, res) => {
  const propertyId = Number(req.params.propertyId);
  const savedInWishlists = await wishlistModel.checkProperty(req.user.id, propertyId);

  res.status(200).json({
    success: true,
    data: {
      is_saved: savedInWishlists.length > 0,
      wishlists: savedInWishlists
    }
  });
});

module.exports = {
  createWishlist,
  getMyWishlists,
  getWishlist,
  addItem,
  removeItem,
  deleteWishlist,
  checkProperty
};
