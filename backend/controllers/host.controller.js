const asyncHandler = require('../middlewares/asyncHandler');
const hostModel = require('../models/host.model');
const propertyModel = require('../models/property.model');
const bookingModel = require('../models/booking.model');
const { toISTString } = require('../utils/formatters');

function requireHostAccess(req, res) {
  if (!req.user || (!req.user.is_host && req.user.role !== 'host' && req.user.role !== 'admin')) {
    res.status(403).json({
      success: false,
      message: 'Access restricted to property hosts.',
      code: 'HOST_ACCESS_REQUIRED'
    });
    return false;
  }
  return true;
}

/**
 * @route   GET /api/host/stats
 * @desc    Get host performance stats & upcoming action items
 * @access  Private (Host)
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  if (!requireHostAccess(req, res)) return;

  const data = await hostModel.getDashboardStats(req.user.id);

  res.status(200).json({
    success: true,
    data: {
      stats: {
        ...data.stats,
        total_earnings: parseFloat(data.stats.total_earnings || 0),
        pending_payout: parseFloat(data.stats.pending_payout || 0),
        avg_rating: parseFloat(data.stats.avg_rating || 5.0)
      },
      upcoming_action_items: data.upcomingActionItems.map((item) => ({
        ...item,
        total_amount: parseFloat(item.total_amount || 0),
        host_payout: parseFloat(item.host_payout || 0)
      }))
    }
  });
});

/**
 * @route   GET /api/host/earnings
 * @desc    Get monthly earnings summary
 * @access  Private (Host)
 */
const getEarningsSummary = asyncHandler(async (req, res) => {
  if (!requireHostAccess(req, res)) return;

  const year = req.query.year ? parseInt(req.query.year, 10) : new Date().getFullYear();
  const months = await hostModel.getEarningsSummary(req.user.id, year);

  const formatted = months.map((m) => ({
    ...m,
    earnings: parseFloat(m.earnings || 0),
    bookings_count: parseInt(m.bookings_count || 0, 10),
    nights_booked: parseInt(m.nights_booked || 0, 10)
  }));

  const totalEarningsYear = formatted.reduce((acc, curr) => acc + curr.earnings, 0);

  res.status(200).json({
    success: true,
    data: {
      year,
      total_earnings: totalEarningsYear,
      monthly: formatted
    }
  });
});

/**
 * @route   GET /api/host/reservations
 * @desc    Get host reservations with status filter
 * @access  Private (Host)
 */
const getReservations = asyncHandler(async (req, res) => {
  if (!requireHostAccess(req, res)) return;

  const status = req.query.status || 'all';
  const reservations = await hostModel.getReservations(req.user.id, status);

  const formatted = reservations.map((r) => ({
    ...r,
    base_price: parseFloat(r.base_price || 0),
    cleaning_fee: parseFloat(r.cleaning_fee || 0),
    service_fee: parseFloat(r.service_fee || 0),
    taxes: parseFloat(r.taxes || 0),
    total_amount: parseFloat(r.total_amount || 0),
    host_payout: parseFloat(r.host_payout || 0),
    created_at: toISTString(r.created_at),
    updated_at: toISTString(r.updated_at)
  }));

  res.status(200).json({
    success: true,
    data: {
      count: formatted.length,
      reservations: formatted
    }
  });
});

/**
 * @route   GET /api/host/calendar/:propertyId
 * @desc    Get calendar availability, pricing & bookings for a property
 * @access  Private (Host)
 */
const getCalendarData = asyncHandler(async (req, res) => {
  if (!requireHostAccess(req, res)) return;

  const propertyId = Number(req.params.propertyId);

  // Default to 3 months around current date
  const now = new Date();
  const defaultStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const defaultEnd = new Date(now.getFullYear(), now.getMonth() + 3, 0).toISOString().split('T')[0];

  const startDate = req.query.startDate || defaultStart;
  const endDate = req.query.endDate || defaultEnd;

  const data = await hostModel.getCalendarData(propertyId, req.user.id, startDate, endDate);

  if (!data.property) {
    return res.status(404).json({
      success: false,
      message: 'Property not found or does not belong to your host account.',
      code: 'PROPERTY_NOT_FOUND'
    });
  }

  res.status(200).json({
    success: true,
    data: {
      property: {
        ...data.property,
        price_per_night: parseFloat(data.property.price_per_night || 0)
      },
      overrides: data.overrides.map((o) => ({
        ...o,
        custom_price: o.custom_price ? parseFloat(o.custom_price) : null
      })),
      bookings: data.bookings.map((b) => ({
        ...b,
        total_amount: parseFloat(b.total_amount || 0),
        host_payout: parseFloat(b.host_payout || 0)
      }))
    }
  });
});

/**
 * @route   POST /api/host/calendar/:propertyId/override
 * @desc    Set availability or custom price for a single date
 * @access  Private (Host)
 */
const setDateOverride = asyncHandler(async (req, res) => {
  if (!requireHostAccess(req, res)) return;

  const propertyId = Number(req.params.propertyId);
  const { date, is_available, custom_price } = req.body;

  if (!date) {
    return res.status(400).json({
      success: false,
      message: 'Date is required (YYYY-MM-DD).',
      code: 'DATE_REQUIRED'
    });
  }

  // Verify property belongs to host
  const prop = await propertyModel.getPropertyById(propertyId);
  if (!prop || Number(prop.host_id) !== Number(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: 'You can only update calendar for your own listings.',
      code: 'NOT_PROPERTY_OWNER'
    });
  }

  await hostModel.setDateAvailability(
    propertyId,
    date,
    is_available,
    custom_price,
    req.user.id
  );

  res.status(200).json({
    success: true,
    data: {
      property_id: propertyId,
      date,
      is_available: is_available !== undefined ? is_available : null,
      custom_price: custom_price !== undefined ? custom_price : null,
      message: 'Calendar updated successfully.'
    }
  });
});

/**
 * @route   POST /api/host/calendar/:propertyId/batch-override
 * @desc    Set availability or custom price for multiple dates
 * @access  Private (Host)
 */
const setBatchDateOverride = asyncHandler(async (req, res) => {
  if (!requireHostAccess(req, res)) return;

  const propertyId = Number(req.params.propertyId);
  const { dates = [], is_available, custom_price } = req.body;

  if (!Array.isArray(dates) || dates.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Array of dates (YYYY-MM-DD) is required.',
      code: 'DATES_REQUIRED'
    });
  }

  // Verify ownership
  const prop = await propertyModel.getPropertyById(propertyId);
  if (!prop || Number(prop.host_id) !== Number(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: 'You can only update calendar for your own listings.',
      code: 'NOT_PROPERTY_OWNER'
    });
  }

  for (const d of dates) {
    await hostModel.setDateAvailability(
      propertyId,
      d,
      is_available,
      custom_price,
      req.user.id
    );
  }

  res.status(200).json({
    success: true,
    data: {
      property_id: propertyId,
      updated_dates_count: dates.length,
      message: `Updated calendar for ${dates.length} date(s).`
    }
  });
});

/**
 * @route   GET /api/host/payouts
 * @desc    Get payout history & lifetime payouts
 * @access  Private (Host)
 */
const getPayoutHistory = asyncHandler(async (req, res) => {
  if (!requireHostAccess(req, res)) return;

  const limit = req.query.limit ? parseInt(req.query.limit, 10) : 50;
  const offset = req.query.offset ? parseInt(req.query.offset, 10) : 0;

  const data = await hostModel.getPayoutHistory(req.user.id, limit, offset);

  res.status(200).json({
    success: true,
    data: {
      summary: {
        total_paid_out: parseFloat(data.summary.total_paid_out || 0),
        upcoming_payout: parseFloat(data.summary.upcoming_payout || 0),
        total_payout_bookings: parseInt(data.summary.total_payout_bookings || 0, 10)
      },
      payouts: data.payouts.map((p) => ({
        ...p,
        total_amount: parseFloat(p.total_amount || 0),
        service_fee: parseFloat(p.service_fee || 0),
        cleaning_fee: parseFloat(p.cleaning_fee || 0),
        host_payout: parseFloat(p.host_payout || 0),
        created_at: toISTString(p.created_at)
      }))
    }
  });
});

/**
 * @route   PUT /api/host/listings/:propertyId/status
 * @desc    Toggle property active/inactive status (snooze / unlist)
 * @access  Private (Host)
 */
const toggleListingStatus = asyncHandler(async (req, res) => {
  if (!requireHostAccess(req, res)) return;

  const propertyId = Number(req.params.propertyId);
  const { is_active } = req.body;

  if (is_active === undefined) {
    return res.status(400).json({
      success: false,
      message: 'is_active boolean is required.',
      code: 'IS_ACTIVE_REQUIRED'
    });
  }

  const result = await hostModel.togglePropertyStatus(
    propertyId,
    req.user.id,
    !!is_active,
    req.user.id
  );

  if (!result || result.affected_rows === 0) {
    return res.status(404).json({
      success: false,
      message: 'Listing not found or you are not the owner.',
      code: 'LISTING_NOT_FOUND'
    });
  }

  res.status(200).json({
    success: true,
    data: {
      property_id: propertyId,
      is_active: !!is_active,
      message: is_active ? 'Listing is now active.' : 'Listing is now snoozed/inactive.'
    }
  });
});

/**
 * @route   PUT /api/host/reservations/:bookingId/status
 * @desc    Accept or decline/cancel reservation
 * @access  Private (Host)
 */
const updateReservationStatus = asyncHandler(async (req, res) => {
  if (!requireHostAccess(req, res)) return;

  const bookingId = Number(req.params.bookingId);
  const { status, reason } = req.body;

  if (!['confirmed', 'cancelled'].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be either 'confirmed' (accept) or 'cancelled' (decline).",
      code: 'INVALID_STATUS'
    });
  }

  const booking = await bookingModel.getById(bookingId);
  if (!booking || Number(booking.host_id) !== Number(req.user.id)) {
    return res.status(404).json({
      success: false,
      message: 'Reservation not found or does not belong to your listings.',
      code: 'RESERVATION_NOT_FOUND'
    });
  }

  if (status === 'cancelled') {
    // Decline / cancel reservation and release dates
    await bookingModel.cancelBooking(
      bookingId,
      req.user.id,
      reason || 'Declined by host'
    );
  } else {
    // Accept / confirm reservation
    await hostModel.updateReservationStatus(
      bookingId,
      'confirmed',
      'paid',
      req.user.id
    );
  }

  res.status(200).json({
    success: true,
    data: {
      booking_id: bookingId,
      status,
      message: status === 'confirmed' ? 'Reservation accepted!' : 'Reservation declined.'
    }
  });
});

module.exports = {
  getDashboardStats,
  getEarningsSummary,
  getReservations,
  getCalendarData,
  setDateOverride,
  setBatchDateOverride,
  getPayoutHistory,
  toggleListingStatus,
  updateReservationStatus
};
