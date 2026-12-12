const asyncHandler = require('../middlewares/asyncHandler');
const propertyModel = require('../models/property.model');
const pool = require('../config/db');

/**
 * GET /api/search
 * Search properties with multi-criteria filters and pagination
 */
const search = asyncHandler(async (req, res) => {
  const {
    location,
    checkIn,
    checkOut,
    guests,
    minPrice,
    maxPrice,
    propertyType,
    placeType,
    bedrooms,
    beds,
    bathrooms,
    amenities,
    categoryId,
    sortBy = 'relevance',
    page = 1,
    limit = 20
  } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const offset = (pageNum - 1) * limitNum;

  // Handle amenities array or comma-separated string
  let amenityIds = null;
  if (Array.isArray(amenities)) {
    amenityIds = amenities.join(',');
  } else if (typeof amenities === 'string' && amenities.trim() !== '') {
    amenityIds = amenities.trim();
  }

  const filterParams = {
    location,
    checkIn,
    checkOut,
    guests,
    minPrice,
    maxPrice,
    propertyType,
    placeType,
    bedrooms,
    beds,
    bathrooms,
    amenityIds,
    categoryId,
    sortBy,
    limit: limitNum,
    offset
  };

  const [properties, totalCount] = await Promise.all([
    propertyModel.searchProperties(filterParams),
    propertyModel.searchPropertiesCount(filterParams)
  ]);

  // Format image_urls from string to array
  const formattedProperties = properties.map((p) => ({
    ...p,
    images: p.image_urls ? p.image_urls.split('|||').filter(Boolean) : []
  }));

  const totalPages = Math.ceil(totalCount / limitNum) || (totalCount > 0 ? 1 : 0);

  res.status(200).json({
    success: true,
    data: {
      properties: formattedProperties,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalCount,
        totalPages
      }
    }
  });
});

/**
 * GET /api/search/map
 * Lightweight endpoint returning pins for Leaflet map
 */
const searchMap = asyncHandler(async (req, res) => {
  const {
    location,
    checkIn,
    checkOut,
    guests,
    minPrice,
    maxPrice,
    propertyType,
    placeType,
    bedrooms,
    beds,
    bathrooms,
    amenities,
    categoryId
  } = req.query;

  let amenityIds = null;
  if (Array.isArray(amenities)) {
    amenityIds = amenities.join(',');
  } else if (typeof amenities === 'string' && amenities.trim() !== '') {
    amenityIds = amenities.trim();
  }

  const pins = await propertyModel.searchPropertiesMap({
    location,
    checkIn,
    checkOut,
    guests,
    minPrice,
    maxPrice,
    propertyType,
    placeType,
    bedrooms,
    beds,
    bathrooms,
    amenityIds,
    categoryId
  });

  res.status(200).json({
    success: true,
    data: pins
  });
});

/**
 * GET /api/search/filters
 * Returns filter options (categories, amenities, property types)
 */
const getFilters = asyncHandler(async (req, res) => {
  const [categoriesResult] = await pool.query('CALL sp_category_list_active()');
  const [amenitiesResult] = await pool.query('CALL sp_amenity_list_active()');

  const categories = categoriesResult[0] || [];
  const amenities = amenitiesResult[0] || [];

  const propertyTypes = [
    { value: 'villa', label: 'Villa' },
    { value: 'house', label: 'House' },
    { value: 'flat', label: 'Flat / Apartment' },
    { value: 'cabin', label: 'Cabin' },
    { value: 'cottage', label: 'Cottage' },
    { value: 'farmhouse', label: 'Farmhouse' },
    { value: 'hotel', label: 'Hotel' },
    { value: 'guest_house', label: 'Guest house' },
    { value: 'treehouse', label: 'Treehouse' },
    { value: 'tent', label: 'Tent' },
    { value: 'castle', label: 'Heritage / Castle' }
  ];

  const placeTypes = [
    { value: 'entire_place', label: 'Entire place', description: 'A place all to yourself' },
    { value: 'private_room', label: 'Private room', description: 'Your own room in a home or hotel, plus shared common spaces' },
    { value: 'shared_room', label: 'Shared room', description: 'A sleeping space and common areas that may be shared with others' }
  ];

  res.status(200).json({
    success: true,
    data: {
      categories,
      amenities,
      propertyTypes,
      placeTypes
    }
  });
});

module.exports = {
  search,
  searchMap,
  getFilters
};
