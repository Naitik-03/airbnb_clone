const propertyModel = require('../models/property.model');
const asyncHandler = require('../middlewares/asyncHandler');
const { toISTString } = require('../utils/formatters');

function formatPropertyTimestamps(property) {
  if (!property) return null;
  return {
    ...property,
    created_at: toISTString(property.created_at),
    updated_at: toISTString(property.updated_at),
    ...(property.host_since && { host_since: toISTString(property.host_since) })
  };
}

/**
 * @route   POST /api/properties
 * @desc    Create a new property listing (Complete multi-step payload)
 * @access  Private
 */
const create = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    property_type,
    place_type,
    address_line1,
    address_line2,
    city,
    state,
    country,
    pincode,
    latitude,
    longitude,
    max_guests,
    bedrooms,
    beds,
    bathrooms,
    price_per_night,
    cleaning_fee,
    weekly_discount,
    monthly_discount,
    check_in_time,
    check_out_time,
    min_nights,
    max_nights,
    cancellation_policy,
    amenity_ids,
    category_ids,
    house_rules,
    images
  } = req.body;

  if (!title || !description || !address_line1 || !city || !state || !pincode || !price_per_night) {
    return res.status(400).json({
      success: false,
      message: 'Please fill in all mandatory property fields (title, description, address, city, state, pincode, price).',
      code: 'MISSING_FIELDS'
    });
  }

  // 1. Create property record
  const newProperty = await propertyModel.createProperty({
    hostId: req.user.id,
    title,
    description,
    propertyType: property_type || 'house',
    placeType: place_type || 'entire_place',
    addressLine1: address_line1,
    addressLine2: address_line2 || null,
    city,
    state,
    country: country || 'India',
    pincode,
    latitude: latitude || null,
    longitude: longitude || null,
    maxGuests: max_guests ? Number(max_guests) : 1,
    bedrooms: bedrooms ? Number(bedrooms) : 1,
    beds: beds ? Number(beds) : 1,
    bathrooms: bathrooms ? Number(bathrooms) : 1,
    pricePerNight: Number(price_per_night),
    cleaningFee: cleaning_fee ? Number(cleaning_fee) : 0,
    weeklyDiscount: weekly_discount ? Number(weekly_discount) : 0,
    monthlyDiscount: monthly_discount ? Number(monthly_discount) : 0,
    checkInTime: check_in_time || '14:00:00',
    checkOutTime: check_out_time || '11:00:00',
    minNights: min_nights ? Number(min_nights) : 1,
    maxNights: max_nights ? Number(max_nights) : 365,
    cancellationPolicy: cancellation_policy || 'moderate',
    createdBy: req.user.id
  });

  if (!newProperty) {
    return res.status(500).json({
      success: false,
      message: 'Failed to create property.',
      code: 'PROPERTY_CREATION_FAILED'
    });
  }

  const propertyId = newProperty.id;

  // 2. Attach amenities
  if (Array.isArray(amenity_ids) && amenity_ids.length > 0) {
    for (const amenityId of amenity_ids) {
      await propertyModel.addAmenity({
        propertyId,
        amenityId: Number(amenityId),
        createdBy: req.user.id
      });
    }
  }

  // 3. Attach categories
  if (Array.isArray(category_ids) && category_ids.length > 0) {
    for (const categoryId of category_ids) {
      await propertyModel.addCategory({
        propertyId,
        categoryId: Number(categoryId),
        createdBy: req.user.id
      });
    }
  }

  // 4. Attach house rules
  if (Array.isArray(house_rules) && house_rules.length > 0) {
    for (const rule of house_rules) {
      if (rule && typeof rule === 'string') {
        await propertyModel.addHouseRule({
          propertyId,
          ruleText: rule.trim(),
          createdBy: req.user.id
        });
      }
    }
  }

  // 5. Attach images
  if (Array.isArray(images) && images.length > 0) {
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      const imageUrl = typeof img === 'string' ? img : img.image_url;
      const isCover = typeof img === 'object' && img.is_cover ? 1 : i === 0 ? 1 : 0;
      const displayOrder = typeof img === 'object' && img.display_order !== undefined ? img.display_order : i;

      if (imageUrl) {
        await propertyModel.addImage({
          propertyId,
          imageUrl,
          caption: img.caption || null,
          displayOrder,
          isCover,
          createdBy: req.user.id
        });
      }
    }
  }

  // Fetch full constructed property details
  const fullProperty = await propertyModel.getPropertyById({ propertyId });
  const propertyImages = await propertyModel.getImages({ propertyId });
  const propertyAmenities = await propertyModel.getAmenities({ propertyId });
  const propertyRules = await propertyModel.getHouseRules({ propertyId });

  res.status(201).json({
    success: true,
    data: {
      property: {
        ...formatPropertyTimestamps(fullProperty || newProperty),
        images: propertyImages,
        amenities: propertyAmenities,
        rules: propertyRules
      }
    }
  });
});

/**
 * @route   POST /api/properties/upload-photos
 * @desc    Upload multiple listing photos
 * @access  Private
 */
const uploadPhotos = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please provide at least one photo to upload.',
      code: 'NO_FILES_UPLOADED'
    });
  }

  const uploadedPhotos = req.files.map((file, idx) => ({
    url: `/uploads/${file.filename}`,
    originalName: file.originalname,
    display_order: idx,
    is_cover: idx === 0
  }));

  res.status(200).json({
    success: true,
    data: {
      photos: uploadedPhotos
    }
  });
});

/**
 * @route   GET /api/properties/host/my-listings
 * @desc    Get all listings belonging to authenticated host
 * @access  Private
 */
const getMyListings = asyncHandler(async (req, res) => {
  const listings = await propertyModel.listPropertiesByHost({ hostId: req.user.id });

  const formatted = listings.map((p) => formatPropertyTimestamps(p));

  res.status(200).json({
    success: true,
    data: {
      properties: formatted
    }
  });
});

/**
 * @route   GET /api/properties/:id
 * @desc    Get property by ID with images, amenities, host, rules
 * @access  Public
 */
const getById = asyncHandler(async (req, res) => {
  const propertyId = Number(req.params.id);
  if (!propertyId || isNaN(propertyId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid property ID.',
      code: 'INVALID_ID'
    });
  }

  const property = await propertyModel.getPropertyById({ propertyId });

  if (!property || property.status_flag === 0) {
    return res.status(404).json({
      success: false,
      message: 'Property not found.',
      code: 'PROPERTY_NOT_FOUND'
    });
  }

  const images = await propertyModel.getImages({ propertyId });
  const amenities = await propertyModel.getAmenities({ propertyId });
  const rules = await propertyModel.getHouseRules({ propertyId });

  res.status(200).json({
    success: true,
    data: {
      property: {
        ...formatPropertyTimestamps(property),
        images,
        amenities,
        rules
      }
    }
  });
});

/**
 * @route   PUT /api/properties/:id
 * @desc    Update property details
 * @access  Private (Host or Admin)
 */
const update = asyncHandler(async (req, res) => {
  const propertyId = Number(req.params.id);
  const existing = await propertyModel.getPropertyById({ propertyId });

  if (!existing || existing.status_flag === 0) {
    return res.status(404).json({
      success: false,
      message: 'Property not found.',
      code: 'PROPERTY_NOT_FOUND'
    });
  }

  // Ownership verification
  if (existing.host_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: You do not own this property listing.',
      code: 'FORBIDDEN_OWNERSHIP'
    });
  }

  const updatedProperty = await propertyModel.updateProperty({
    propertyId,
    hostId: existing.host_id,
    title: req.body.title,
    description: req.body.description,
    propertyType: req.body.property_type,
    placeType: req.body.place_type,
    addressLine1: req.body.address_line1,
    addressLine2: req.body.address_line2,
    city: req.body.city,
    state: req.body.state,
    country: req.body.country,
    pincode: req.body.pincode,
    latitude: req.body.latitude,
    longitude: req.body.longitude,
    maxGuests: req.body.max_guests ? Number(req.body.max_guests) : undefined,
    bedrooms: req.body.bedrooms ? Number(req.body.bedrooms) : undefined,
    beds: req.body.beds ? Number(req.body.beds) : undefined,
    bathrooms: req.body.bathrooms ? Number(req.body.bathrooms) : undefined,
    pricePerNight: req.body.price_per_night ? Number(req.body.price_per_night) : undefined,
    cleaningFee: req.body.cleaning_fee !== undefined ? Number(req.body.cleaning_fee) : undefined,
    weeklyDiscount: req.body.weekly_discount !== undefined ? Number(req.body.weekly_discount) : undefined,
    monthlyDiscount: req.body.monthly_discount !== undefined ? Number(req.body.monthly_discount) : undefined,
    checkInTime: req.body.check_in_time,
    checkOutTime: req.body.check_out_time,
    minNights: req.body.min_nights ? Number(req.body.min_nights) : undefined,
    maxNights: req.body.max_nights ? Number(req.body.max_nights) : undefined,
    cancellationPolicy: req.body.cancellation_policy,
    updatedBy: req.user.id
  });

  res.status(200).json({
    success: true,
    data: {
      property: formatPropertyTimestamps(updatedProperty)
    }
  });
});

/**
 * @route   DELETE /api/properties/:id
 * @desc    Soft delete property listing
 * @access  Private (Host or Admin)
 */
const softDelete = asyncHandler(async (req, res) => {
  const propertyId = Number(req.params.id);
  const existing = await propertyModel.getPropertyById({ propertyId });

  if (!existing || existing.status_flag === 0) {
    return res.status(404).json({
      success: false,
      message: 'Property not found.',
      code: 'PROPERTY_NOT_FOUND'
    });
  }

  if (existing.host_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: You do not own this property listing.',
      code: 'FORBIDDEN_OWNERSHIP'
    });
  }

  const success = await propertyModel.softDeleteProperty({
    propertyId,
    hostId: existing.host_id,
    updatedBy: req.user.id
  });

  if (!success) {
    return res.status(500).json({
      success: false,
      message: 'Failed to deactivate property.',
      code: 'DEACTIVATE_FAILED'
    });
  }

  res.status(200).json({
    success: true,
    data: {
      message: 'Property listing deactivated successfully.'
    }
  });
});

/**
 * @route   POST /api/properties/:id/images
 * @desc    Add single image to property
 * @access  Private
 */
const addImage = asyncHandler(async (req, res) => {
  const propertyId = Number(req.params.id);
  const { image_url, caption, display_order, is_cover } = req.body;

  if (!image_url) {
    return res.status(400).json({
      success: false,
      message: 'image_url is required.',
      code: 'IMAGE_URL_REQUIRED'
    });
  }

  const image = await propertyModel.addImage({
    propertyId,
    imageUrl: image_url,
    caption,
    displayOrder: display_order || 0,
    isCover: !!is_cover,
    createdBy: req.user.id
  });

  res.status(201).json({
    success: true,
    data: {
      image
    }
  });
});

/**
 * @route   DELETE /api/properties/images/:imageId
 * @desc    Soft delete property image
 * @access  Private
 */
const removeImage = asyncHandler(async (req, res) => {
  const imageId = Number(req.params.imageId);
  const success = await propertyModel.removeImage({
    imageId,
    updatedBy: req.user.id
  });

  if (!success) {
    return res.status(404).json({
      success: false,
      message: 'Image not found or already removed.',
      code: 'IMAGE_NOT_FOUND'
    });
  }

  res.status(200).json({
    success: true,
    data: {
      message: 'Image removed successfully.'
    }
  });
});

/**
 * @route   GET /api/properties/:id/detail
 * @desc    Get complete property details with host, images, amenities, rules, and categories
 * @access  Public
 */
const getFullDetail = asyncHandler(async (req, res) => {
  const propertyId = Number(req.params.id);
  const property = await propertyModel.getFullDetail(propertyId);

  if (!property) {
    return res.status(404).json({
      success: false,
      message: 'Property not found.',
      code: 'PROPERTY_NOT_FOUND'
    });
  }

  res.status(200).json({
    success: true,
    data: {
      property: formatPropertyTimestamps(property)
    }
  });
});

/**
 * @route   GET /api/properties/:id/availability
 * @desc    Get blocked/custom pricing calendar dates for a property
 * @access  Public
 */
const getAvailability = asyncHandler(async (req, res) => {
  const propertyId = Number(req.params.id);
  const { startDate, endDate } = req.query;

  const availability = await propertyModel.getAvailabilityRange(propertyId, startDate, endDate);

  res.status(200).json({
    success: true,
    data: {
      availability
    }
  });
});

/**
 * @route   POST /api/properties/:id/calculate-price
 * @desc    Calculate total price for dates, guests, fees, and discounts
 * @access  Public
 */
const calculatePrice = asyncHandler(async (req, res) => {
  const propertyId = Number(req.params.id);
  const { checkIn, checkOut, guests = 1 } = req.body;

  if (!checkIn || !checkOut) {
    return res.status(400).json({
      success: false,
      message: 'checkIn and checkOut dates are required.',
      code: 'DATES_REQUIRED'
    });
  }

  const breakdown = await propertyModel.calculatePrice(propertyId, checkIn, checkOut, guests);

  if (!breakdown) {
    return res.status(404).json({
      success: false,
      message: 'Unable to calculate price. Property not found.',
      code: 'PROPERTY_NOT_FOUND'
    });
  }

  res.status(200).json({
    success: true,
    data: {
      breakdown
    }
  });
});

/**
 * @route   GET /api/properties/:id/reviews
 * @desc    Get paginated reviews for a property
 * @access  Public
 */
const getReviews = asyncHandler(async (req, res) => {
  const propertyId = Number(req.params.id);
  const { page = 1, limit = 20 } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const offset = (pageNum - 1) * limitNum;

  const reviews = await propertyModel.getReviews(propertyId, limitNum, offset);

  res.status(200).json({
    success: true,
    data: {
      reviews: reviews.map((r) => ({
        ...r,
        created_at: toISTString(r.created_at)
      })),
      page: pageNum,
      limit: limitNum
    }
  });
});

module.exports = {
  create,
  uploadPhotos,
  getMyListings,
  getById,
  update,
  softDelete,
  addImage,
  removeImage,
  getFullDetail,
  getAvailability,
  calculatePrice,
  getReviews
};
