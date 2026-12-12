const propertyModel = require('../models/property.model');
const asyncHandler = require('../middlewares/asyncHandler');
const { toISTString } = require('../utils/formatters');

function formatListingCard(property) {
  if (!property) return null;
  const images = property.image_urls
    ? property.image_urls.split('|||').filter(Boolean)
    : [];

  return {
    id: property.id,
    host_id: property.host_id,
    title: property.title,
    description: property.description,
    property_type: property.property_type,
    place_type: property.place_type,
    city: property.city,
    state: property.state,
    country: property.country,
    price_per_night: Number(property.price_per_night),
    cleaning_fee: Number(property.cleaning_fee || 0),
    max_guests: property.max_guests,
    bedrooms: property.bedrooms,
    beds: property.beds,
    bathrooms: property.bathrooms,
    is_featured: !!property.is_featured,
    is_approved: !!property.is_approved,
    avg_rating: Number(property.avg_rating || 0),
    total_reviews: property.total_reviews || 0,
    images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80'],
    cover_image: images[0] || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
    created_at: toISTString(property.created_at)
  };
}

/**
 * @route   GET /api/home/featured
 * @desc    Get featured properties for homepage
 * @access  Public
 */
const getFeaturedProperties = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 24, 100);
  const offset = Number(req.query.offset) || 0;

  const rawList = await propertyModel.listFeatured({ limit, offset });
  const properties = rawList.map(formatListingCard);

  res.status(200).json({
    success: true,
    data: {
      properties,
      count: properties.length
    }
  });
});

/**
 * @route   GET /api/home/category/:slug
 * @desc    Get properties filtered by category slug
 * @access  Public
 */
const getByCategory = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const limit = Math.min(Number(req.query.limit) || 24, 100);
  const offset = Number(req.query.offset) || 0;

  const rawList = await propertyModel.listByCategory({
    categorySlug: slug,
    limit,
    offset
  });
  const properties = rawList.map(formatListingCard);

  res.status(200).json({
    success: true,
    data: {
      category_slug: slug,
      properties,
      count: properties.length
    }
  });
});

/**
 * @route   GET /api/home/recent
 * @desc    Get newly added properties
 * @access  Public
 */
const getRecent = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 24, 100);
  const offset = Number(req.query.offset) || 0;

  const rawList = await propertyModel.listRecent({ limit, offset });
  const properties = rawList.map(formatListingCard);

  res.status(200).json({
    success: true,
    data: {
      properties,
      count: properties.length
    }
  });
});

module.exports = {
  getFeaturedProperties,
  getByCategory,
  getRecent
};
