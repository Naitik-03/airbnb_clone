const pool = require('../config/db');

async function createProperty({
  hostId,
  title,
  description,
  propertyType,
  placeType,
  addressLine1,
  addressLine2 = null,
  city,
  state,
  country = 'India',
  pincode,
  latitude = null,
  longitude = null,
  maxGuests = 1,
  bedrooms = 1,
  beds = 1,
  bathrooms = 1,
  pricePerNight,
  cleaningFee = 0,
  weeklyDiscount = 0,
  monthlyDiscount = 0,
  checkInTime = '14:00:00',
  checkOutTime = '11:00:00',
  minNights = 1,
  maxNights = 365,
  cancellationPolicy = 'moderate',
  createdBy
}) {
  const [result] = await pool.query(
    'CALL sp_property_create(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      hostId,
      title,
      description,
      propertyType,
      placeType,
      addressLine1,
      addressLine2,
      city,
      state,
      country,
      pincode,
      latitude,
      longitude,
      maxGuests,
      bedrooms,
      beds,
      bathrooms,
      pricePerNight,
      cleaningFee,
      weeklyDiscount,
      monthlyDiscount,
      checkInTime,
      checkOutTime,
      minNights,
      maxNights,
      cancellationPolicy,
      createdBy
    ]
  );
  return result[0]?.[0] || null;
}

async function updateProperty({
  propertyId,
  hostId,
  title,
  description,
  propertyType,
  placeType,
  addressLine1,
  addressLine2 = null,
  city,
  state,
  country = 'India',
  pincode,
  latitude = null,
  longitude = null,
  maxGuests,
  bedrooms,
  beds,
  bathrooms,
  pricePerNight,
  cleaningFee,
  weeklyDiscount,
  monthlyDiscount,
  checkInTime,
  checkOutTime,
  minNights,
  maxNights,
  cancellationPolicy,
  updatedBy
}) {
  const [result] = await pool.query(
    'CALL sp_property_update(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      propertyId,
      hostId,
      title,
      description,
      propertyType,
      placeType,
      addressLine1,
      addressLine2,
      city,
      state,
      country,
      pincode,
      latitude,
      longitude,
      maxGuests,
      bedrooms,
      beds,
      bathrooms,
      pricePerNight,
      cleaningFee,
      weeklyDiscount,
      monthlyDiscount,
      checkInTime,
      checkOutTime,
      minNights,
      maxNights,
      cancellationPolicy,
      updatedBy
    ]
  );
  return result[0]?.[0] || null;
}

async function getPropertyById(arg) {
  const propertyId = typeof arg === 'object' && arg !== null ? arg.propertyId : arg;
  const [result] = await pool.query('CALL sp_property_get_by_id(?)', [propertyId]);
  return result[0]?.[0] || null;
}

async function listPropertiesByHost({ hostId }) {
  const [result] = await pool.query('CALL sp_property_list_by_host(?)', [hostId]);
  return result[0] || [];
}

async function softDeleteProperty({ propertyId, hostId, updatedBy }) {
  const [result] = await pool.query('CALL sp_property_soft_delete(?, ?, ?)', [
    propertyId,
    hostId,
    updatedBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function addImage({
  propertyId,
  imageUrl,
  caption = null,
  displayOrder = 0,
  isCover = 0,
  createdBy
}) {
  const [result] = await pool.query(
    'CALL sp_property_image_add(?, ?, ?, ?, ?, ?)',
    [propertyId, imageUrl, caption, displayOrder, isCover ? 1 : 0, createdBy]
  );
  return result[0]?.[0] || null;
}

async function removeImage({ imageId, updatedBy }) {
  const [result] = await pool.query('CALL sp_property_image_remove(?, ?)', [
    imageId,
    updatedBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function reorderImage({ imageId, displayOrder, isCover, updatedBy }) {
  const [result] = await pool.query('CALL sp_property_image_reorder(?, ?, ?, ?)', [
    imageId,
    displayOrder,
    isCover ? 1 : 0,
    updatedBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function getImages({ propertyId }) {
  const [result] = await pool.query('CALL sp_property_get_images(?)', [propertyId]);
  return result[0] || [];
}

async function addAmenity({ propertyId, amenityId, createdBy }) {
  const [result] = await pool.query('CALL sp_property_amenity_add(?, ?, ?)', [
    propertyId,
    amenityId,
    createdBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function removeAmenity({ propertyId, amenityId, updatedBy }) {
  const [result] = await pool.query('CALL sp_property_amenity_remove(?, ?, ?)', [
    propertyId,
    amenityId,
    updatedBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function getAmenities({ propertyId }) {
  const [result] = await pool.query('CALL sp_property_get_amenities(?)', [propertyId]);
  return result[0] || [];
}

async function addCategory({ propertyId, categoryId, createdBy }) {
  const [result] = await pool.query('CALL sp_property_category_add(?, ?, ?)', [
    propertyId,
    categoryId,
    createdBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function addHouseRule({ propertyId, ruleText, createdBy }) {
  const [result] = await pool.query('CALL sp_house_rule_add(?, ?, ?)', [
    propertyId,
    ruleText,
    createdBy
  ]);
  return result[0]?.[0] || null;
}

async function removeHouseRule({ ruleId, updatedBy }) {
  const [result] = await pool.query('CALL sp_house_rule_remove(?, ?)', [
    ruleId,
    updatedBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function getHouseRules({ propertyId }) {
  const [result] = await pool.query('CALL sp_house_rules_get(?)', [propertyId]);
  return result[0] || [];
}

async function setAvailability({ propertyId, date, isAvailable = 1, customPrice = null, updatedBy }) {
  const [result] = await pool.query('CALL sp_property_availability_set(?, ?, ?, ?, ?)', [
    propertyId,
    date,
    isAvailable,
    customPrice,
    updatedBy
  ]);
  return (result[0]?.[0]?.affected_rows || 0) > 0;
}

async function listFeatured({ limit = 24, offset = 0 } = {}) {
  const [result] = await pool.query('CALL sp_property_list_featured(?, ?)', [
    limit,
    offset
  ]);
  return result[0] || [];
}

async function listByCategory({ categorySlug, limit = 24, offset = 0 }) {
  const [result] = await pool.query('CALL sp_property_list_by_category(?, ?, ?)', [
    categorySlug,
    limit,
    offset
  ]);
  return result[0] || [];
}

async function listRecent({ limit = 24, offset = 0 } = {}) {
  const [result] = await pool.query('CALL sp_property_list_recent(?, ?)', [
    limit,
    offset
  ]);
  return result[0] || [];
}

async function searchProperties({
  location = null,
  checkIn = null,
  checkOut = null,
  guests = null,
  minPrice = null,
  maxPrice = null,
  propertyType = null,
  placeType = null,
  bedrooms = null,
  beds = null,
  bathrooms = null,
  amenityIds = null,
  categoryId = null,
  sortBy = 'relevance',
  limit = 20,
  offset = 0
} = {}) {
  const [result] = await pool.query(
    'CALL sp_property_search(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      location || null,
      checkIn || null,
      checkOut || null,
      guests ? parseInt(guests, 10) : null,
      minPrice !== null && minPrice !== undefined && minPrice !== '' ? parseFloat(minPrice) : null,
      maxPrice !== null && maxPrice !== undefined && maxPrice !== '' ? parseFloat(maxPrice) : null,
      propertyType || null,
      placeType || null,
      bedrooms ? parseInt(bedrooms, 10) : null,
      beds ? parseInt(beds, 10) : null,
      bathrooms ? parseInt(bathrooms, 10) : null,
      amenityIds || null,
      categoryId ? parseInt(categoryId, 10) : null,
      sortBy || 'relevance',
      parseInt(limit, 10) || 20,
      parseInt(offset, 10) || 0
    ]
  );
  return result[0] || [];
}

async function searchPropertiesCount({
  location = null,
  checkIn = null,
  checkOut = null,
  guests = null,
  minPrice = null,
  maxPrice = null,
  propertyType = null,
  placeType = null,
  bedrooms = null,
  beds = null,
  bathrooms = null,
  amenityIds = null,
  categoryId = null
} = {}) {
  const [result] = await pool.query(
    'CALL sp_property_search_count(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      location || null,
      checkIn || null,
      checkOut || null,
      guests ? parseInt(guests, 10) : null,
      minPrice !== null && minPrice !== undefined && minPrice !== '' ? parseFloat(minPrice) : null,
      maxPrice !== null && maxPrice !== undefined && maxPrice !== '' ? parseFloat(maxPrice) : null,
      propertyType || null,
      placeType || null,
      bedrooms ? parseInt(bedrooms, 10) : null,
      beds ? parseInt(beds, 10) : null,
      bathrooms ? parseInt(bathrooms, 10) : null,
      amenityIds || null,
      categoryId ? parseInt(categoryId, 10) : null
    ]
  );
  return result[0]?.[0]?.total_count || 0;
}

async function searchPropertiesMap({
  location = null,
  checkIn = null,
  checkOut = null,
  guests = null,
  minPrice = null,
  maxPrice = null,
  propertyType = null,
  placeType = null,
  bedrooms = null,
  beds = null,
  bathrooms = null,
  amenityIds = null,
  categoryId = null
} = {}) {
  const [result] = await pool.query(
    'CALL sp_property_search_map(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      location || null,
      checkIn || null,
      checkOut || null,
      guests ? parseInt(guests, 10) : null,
      minPrice !== null && minPrice !== undefined && minPrice !== '' ? parseFloat(minPrice) : null,
      maxPrice !== null && maxPrice !== undefined && maxPrice !== '' ? parseFloat(maxPrice) : null,
      propertyType || null,
      placeType || null,
      bedrooms ? parseInt(bedrooms, 10) : null,
      beds ? parseInt(beds, 10) : null,
      bathrooms ? parseInt(bathrooms, 10) : null,
      amenityIds || null,
      categoryId ? parseInt(categoryId, 10) : null
    ]
  );
  return result[0] || [];
}

async function checkAvailability(propertyId, checkIn, checkOut) {
  const [result] = await pool.query(
    'CALL sp_property_check_availability(?, ?, ?)',
    [propertyId, checkIn, checkOut]
  );
  return result[0]?.[0] || { is_available: 1, blocked_nights_count: 0 };
}

async function getFullDetail(propertyId) {
  const [result] = await pool.query('CALL sp_property_get_full_detail(?)', [propertyId]);
  const property = result[0]?.[0] || null;
  if (!property) return null;

  return {
    ...property,
    images: result[1] || [],
    amenities: result[2] || [],
    house_rules: result[3] || [],
    categories: result[4] || []
  };
}

async function getReviews(propertyId, limit = 20, offset = 0) {
  const [result] = await pool.query('CALL sp_property_get_reviews(?, ?, ?)', [
    propertyId,
    limit,
    offset
  ]);
  return result[0] || [];
}

async function getAvailabilityRange(propertyId, startDate = null, endDate = null) {
  const [result] = await pool.query('CALL sp_property_get_availability_range(?, ?, ?)', [
    propertyId,
    startDate,
    endDate
  ]);
  return result[0] || [];
}

async function calculatePrice(propertyId, checkIn, checkOut, guests = 1) {
  const [result] = await pool.query(
    'CALL sp_property_calculate_price(?, ?, ?, ?)',
    [propertyId, checkIn, checkOut, guests]
  );
  return result[0]?.[0] || null;
}

module.exports = {
  createProperty,
  updateProperty,
  getPropertyById,
  listPropertiesByHost,
  softDeleteProperty,
  addImage,
  removeImage,
  reorderImage,
  getImages,
  addAmenity,
  removeAmenity,
  getAmenities,
  addCategory,
  addHouseRule,
  removeHouseRule,
  getHouseRules,
  setAvailability,
  listFeatured,
  listByCategory,
  listRecent,
  searchProperties,
  searchPropertiesCount,
  searchPropertiesMap,
  checkAvailability,
  getFullDetail,
  getReviews,
  getAvailabilityRange,
  calculatePrice
};
