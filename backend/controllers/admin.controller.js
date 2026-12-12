const asyncHandler = require('../middlewares/asyncHandler');
const adminModel = require('../models/admin.model');
const { toISTString } = require('../utils/formatters');

// 1. Dashboard Stats
const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await adminModel.getDashboardStats();

  res.status(200).json({
    success: true,
    data: {
      stats: {
        total_users: parseInt(stats.total_users || 0, 10),
        total_hosts: parseInt(stats.total_hosts || 0, 10),
        total_guests: parseInt(stats.total_guests || 0, 10),
        new_users_30d: parseInt(stats.new_users_30d || 0, 10),
        total_listings: parseInt(stats.total_listings || 0, 10),
        active_listings: parseInt(stats.active_listings || 0, 10),
        pending_approval_listings: parseInt(stats.pending_approval_listings || 0, 10),
        featured_listings: parseInt(stats.featured_listings || 0, 10),
        total_bookings: parseInt(stats.total_bookings || 0, 10),
        confirmed_bookings: parseInt(stats.confirmed_bookings || 0, 10),
        completed_bookings: parseInt(stats.completed_bookings || 0, 10),
        cancelled_bookings: parseInt(stats.cancelled_bookings || 0, 10),
        total_revenue: parseFloat(stats.total_revenue || 0),
        total_platform_commission: parseFloat(stats.total_platform_commission || 0),
        total_host_payouts: parseFloat(stats.total_host_payouts || 0),
        total_taxes_collected: parseFloat(stats.total_taxes_collected || 0),
        total_reviews: parseInt(stats.total_reviews || 0, 10),
        platform_avg_rating: parseFloat(stats.platform_avg_rating || 5.0)
      }
    }
  });
});

// 2. User Management
const listUsers = asyncHandler(async (req, res) => {
  const search = req.query.search || '';
  const role = req.query.role || null;
  const status_flag = req.query.status !== undefined ? parseInt(req.query.status, 10) : null;
  const limit = req.query.limit ? parseInt(req.query.limit, 10) : 20;
  const page = req.query.page ? parseInt(req.query.page, 10) : 1;
  const offset = (page - 1) * limit;

  const result = await adminModel.listUsers({ search, role, status_flag, limit, offset });

  res.status(200).json({
    success: true,
    data: {
      total_count: result.total_count,
      page,
      limit,
      users: result.users.map((u) => ({
        ...u,
        created_at: toISTString(u.created_at),
        updated_at: toISTString(u.updated_at)
      }))
    }
  });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const userId = Number(req.params.id);
  const { role } = req.body;

  if (!['guest', 'host', 'admin'].includes(role)) {
    return res.status(400).json({
      success: false,
      message: "Role must be 'guest', 'host', or 'admin'.",
      code: 'INVALID_ROLE'
    });
  }

  await adminModel.updateUserRole(userId, role, req.user.id);

  res.status(200).json({
    success: true,
    data: {
      user_id: userId,
      role,
      message: `User role updated to ${role}.`
    }
  });
});

const toggleUserStatus = asyncHandler(async (req, res) => {
  const userId = Number(req.params.id);
  const { status_flag } = req.body;

  if (status_flag === undefined || ![0, 1].includes(Number(status_flag))) {
    return res.status(400).json({
      success: false,
      message: 'status_flag must be 0 (deactivate) or 1 (activate).',
      code: 'INVALID_STATUS_FLAG'
    });
  }

  await adminModel.toggleUserStatus(userId, Number(status_flag), req.user.id);

  res.status(200).json({
    success: true,
    data: {
      user_id: userId,
      status_flag: Number(status_flag),
      message: status_flag === 1 ? 'User activated.' : 'User deactivated.'
    }
  });
});

// 3. Listing Management
const listListings = asyncHandler(async (req, res) => {
  const search = req.query.search || '';
  const status_flag = req.query.status !== undefined ? parseInt(req.query.status, 10) : null;
  const is_approved = req.query.approved !== undefined ? parseInt(req.query.approved, 10) : null;
  const is_featured = req.query.featured !== undefined ? parseInt(req.query.featured, 10) : null;
  const limit = req.query.limit ? parseInt(req.query.limit, 10) : 20;
  const page = req.query.page ? parseInt(req.query.page, 10) : 1;
  const offset = (page - 1) * limit;

  const result = await adminModel.listListings({ search, status_flag, is_approved, is_featured, limit, offset });

  res.status(200).json({
    success: true,
    data: {
      total_count: result.total_count,
      page,
      limit,
      listings: result.listings.map((l) => ({
        ...l,
        price_per_night: parseFloat(l.price_per_night || 0),
        avg_rating: parseFloat(l.avg_rating || 0),
        created_at: toISTString(l.created_at),
        updated_at: toISTString(l.updated_at)
      }))
    }
  });
});

const approveListing = asyncHandler(async (req, res) => {
  const propertyId = Number(req.params.id);
  const { is_approved } = req.body;

  await adminModel.approveListing(propertyId, !!is_approved, req.user.id);

  res.status(200).json({
    success: true,
    data: {
      property_id: propertyId,
      is_approved: !!is_approved,
      message: is_approved ? 'Listing approved.' : 'Listing unapproved/rejected.'
    }
  });
});

const toggleFeaturedListing = asyncHandler(async (req, res) => {
  const propertyId = Number(req.params.id);
  const { is_featured } = req.body;

  await adminModel.toggleFeaturedListing(propertyId, !!is_featured, req.user.id);

  res.status(200).json({
    success: true,
    data: {
      property_id: propertyId,
      is_featured: !!is_featured,
      message: is_featured ? 'Listing marked as featured.' : 'Listing removed from featured.'
    }
  });
});

// 4. Booking Management
const listBookings = asyncHandler(async (req, res) => {
  const search = req.query.search || '';
  const booking_status = req.query.status || null;
  const payment_status = req.query.payment_status || null;
  const limit = req.query.limit ? parseInt(req.query.limit, 10) : 20;
  const page = req.query.page ? parseInt(req.query.page, 10) : 1;
  const offset = (page - 1) * limit;

  const result = await adminModel.listBookings({ search, booking_status, payment_status, limit, offset });

  res.status(200).json({
    success: true,
    data: {
      total_count: result.total_count,
      page,
      limit,
      bookings: result.bookings.map((b) => ({
        ...b,
        total_amount: parseFloat(b.total_amount || 0),
        service_fee: parseFloat(b.service_fee || 0),
        cleaning_fee: parseFloat(b.cleaning_fee || 0),
        host_payout: parseFloat(b.host_payout || 0),
        created_at: toISTString(b.created_at)
      }))
    }
  });
});

const cancelBooking = asyncHandler(async (req, res) => {
  const bookingId = Number(req.params.id);
  const { reason = 'Cancelled by system administrator' } = req.body;

  const result = await adminModel.cancelBooking(bookingId, reason, req.user.id);

  res.status(200).json({
    success: true,
    data: {
      booking_id: bookingId,
      message: result?.message || 'Booking cancelled.'
    }
  });
});

// 5. Review Moderation
const listReviews = asyncHandler(async (req, res) => {
  const search = req.query.search || '';
  const status_flag = req.query.status !== undefined ? parseInt(req.query.status, 10) : null;
  const limit = req.query.limit ? parseInt(req.query.limit, 10) : 20;
  const page = req.query.page ? parseInt(req.query.page, 10) : 1;
  const offset = (page - 1) * limit;

  const result = await adminModel.listReviews({ search, status_flag, limit, offset });

  res.status(200).json({
    success: true,
    data: {
      total_count: result.total_count,
      page,
      limit,
      reviews: result.reviews.map((r) => ({
        ...r,
        overall_rating: parseFloat(r.overall_rating || 0),
        created_at: toISTString(r.created_at)
      }))
    }
  });
});

const moderateReview = asyncHandler(async (req, res) => {
  const reviewId = Number(req.params.id);
  const { status_flag } = req.body;

  await adminModel.removeReview(reviewId, Number(status_flag), req.user.id);

  res.status(200).json({
    success: true,
    data: {
      review_id: reviewId,
      status_flag: Number(status_flag),
      message: status_flag === 1 ? 'Review restored.' : 'Review hidden/moderated.'
    }
  });
});

// 6. Category CRUD
const listCategories = asyncHandler(async (req, res) => {
  const categories = await adminModel.listCategories();
  res.status(200).json({
    success: true,
    data: { categories }
  });
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, slug, icon_url, display_order = 0 } = req.body;

  if (!name || !slug) {
    return res.status(400).json({
      success: false,
      message: 'Name and slug are required.',
      code: 'NAME_SLUG_REQUIRED'
    });
  }

  const category = await adminModel.createCategory({
    name: name.trim(),
    slug: slug.trim(),
    icon_url: icon_url || '',
    display_order: parseInt(display_order, 10),
    created_by: req.user.id
  });

  res.status(201).json({
    success: true,
    data: { category }
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const { name, slug, icon_url, display_order, status_flag } = req.body;

  const category = await adminModel.updateCategory({
    id,
    name,
    slug,
    icon_url,
    display_order,
    status_flag,
    updated_by: req.user.id
  });

  res.status(200).json({
    success: true,
    data: { category }
  });
});

// 7. Amenity CRUD
const listAmenities = asyncHandler(async (req, res) => {
  const amenities = await adminModel.listAmenities();
  res.status(200).json({
    success: true,
    data: { amenities }
  });
});

const createAmenity = asyncHandler(async (req, res) => {
  const { name, icon_name, category_group = 'General' } = req.body;

  if (!name || !icon_name) {
    return res.status(400).json({
      success: false,
      message: 'Name and icon_name are required.',
      code: 'NAME_ICON_REQUIRED'
    });
  }

  const amenity = await adminModel.createAmenity({
    name: name.trim(),
    icon_name: icon_name.trim(),
    category_group,
    created_by: req.user.id
  });

  res.status(201).json({
    success: true,
    data: { amenity }
  });
});

const updateAmenity = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const { name, icon_name, category_group, status_flag } = req.body;

  const amenity = await adminModel.updateAmenity({
    id,
    name,
    icon_name,
    category_group,
    status_flag,
    updated_by: req.user.id
  });

  res.status(200).json({
    success: true,
    data: { amenity }
  });
});

// 8. Site Settings
const getSettings = asyncHandler(async (req, res) => {
  const group = req.query.group || null;
  const settings = await adminModel.getSettings(group);

  res.status(200).json({
    success: true,
    data: { settings }
  });
});

const updateSetting = asyncHandler(async (req, res) => {
  const { key } = req.params;
  const { value } = req.body;

  if (value === undefined) {
    return res.status(400).json({
      success: false,
      message: 'value is required.',
      code: 'VALUE_REQUIRED'
    });
  }

  const updated = await adminModel.updateSetting(key, String(value), req.user.id);

  res.status(200).json({
    success: true,
    data: { setting: updated }
  });
});

// 9. Analytics Reports
const getReports = asyncHandler(async (req, res) => {
  const year = req.query.year ? parseInt(req.query.year, 10) : new Date().getFullYear();

  const [bookingTrends, revenueTrends, userTrends, topListings, topHosts] = await Promise.all([
    adminModel.reportBookings(year),
    adminModel.reportRevenue(year),
    adminModel.reportUsers(year),
    adminModel.reportTopListings(10),
    adminModel.reportTopHosts(10)
  ]);

  res.status(200).json({
    success: true,
    data: {
      year,
      booking_trends: bookingTrends,
      revenue_trends: revenueTrends.map((r) => ({
        ...r,
        gross_booking_value: parseFloat(r.gross_booking_value || 0),
        platform_revenue: parseFloat(r.platform_revenue || 0),
        host_payouts: parseFloat(r.host_payouts || 0),
        taxes: parseFloat(r.taxes || 0)
      })),
      user_trends: userTrends,
      top_listings: topListings.map((l) => ({
        ...l,
        gross_revenue: parseFloat(l.gross_revenue || 0),
        commission_earned: parseFloat(l.commission_earned || 0),
        avg_rating: parseFloat(l.avg_rating || 0)
      })),
      top_hosts: topHosts.map((h) => ({
        ...h,
        total_host_payouts: parseFloat(h.total_host_payouts || 0),
        total_gross_value: parseFloat(h.total_gross_value || 0)
      }))
    }
  });
});

// 10. Content Management: Pages & Banners
const listPages = asyncHandler(async (req, res) => {
  const pages = await adminModel.listPages();
  res.status(200).json({
    success: true,
    data: { pages }
  });
});

const updatePage = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const { title, content } = req.body;

  const page = await adminModel.updatePage(slug, title, content, req.user.id);

  res.status(200).json({
    success: true,
    data: { page }
  });
});

const listBanners = asyncHandler(async (req, res) => {
  const banners = await adminModel.listBanners();
  res.status(200).json({
    success: true,
    data: { banners }
  });
});

const createBanner = asyncHandler(async (req, res) => {
  const { title, subtitle, image_url, link_url, display_order = 0 } = req.body;

  if (!title || !image_url) {
    return res.status(400).json({
      success: false,
      message: 'Title and image_url are required.',
      code: 'TITLE_IMAGE_REQUIRED'
    });
  }

  const banner = await adminModel.createBanner({
    title: title.trim(),
    subtitle: subtitle ? subtitle.trim() : null,
    image_url: image_url.trim(),
    link_url: link_url ? link_url.trim() : null,
    display_order: parseInt(display_order, 10),
    created_by: req.user.id
  });

  res.status(201).json({
    success: true,
    data: { banner }
  });
});

const updateBanner = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const { title, subtitle, image_url, link_url, display_order, status_flag } = req.body;

  const banner = await adminModel.updateBanner({
    id,
    title,
    subtitle,
    image_url,
    link_url,
    display_order,
    status_flag,
    updated_by: req.user.id
  });

  res.status(200).json({
    success: true,
    data: { banner }
  });
});

const toggleBanner = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const { status_flag } = req.body;

  const banner = await adminModel.toggleBanner(id, Number(status_flag), req.user.id);

  res.status(200).json({
    success: true,
    data: { banner }
  });
});

module.exports = {
  getDashboardStats,
  listUsers,
  updateUserRole,
  toggleUserStatus,
  listListings,
  approveListing,
  toggleFeaturedListing,
  listBookings,
  cancelBooking,
  listReviews,
  moderateReview,
  listCategories,
  createCategory,
  updateCategory,
  listAmenities,
  createAmenity,
  updateAmenity,
  getSettings,
  updateSetting,
  getReports,
  listPages,
  updatePage,
  listBanners,
  createBanner,
  updateBanner,
  toggleBanner
};
