const asyncHandler = require('../middlewares/asyncHandler');
const bookingModel = require('../models/booking.model');
const paymentModel = require('../models/payment.model');
const propertyModel = require('../models/property.model');
const { generateBookingCode, generateTransactionId } = require('../utils/bookingCode');
const { toISTString } = require('../utils/formatters');

function formatBookingTimestamps(booking) {
  if (!booking) return null;
  return {
    ...booking,
    created_at: toISTString(booking.created_at),
    updated_at: toISTString(booking.updated_at),
    ...(booking.cancelled_at && { cancelled_at: toISTString(booking.cancelled_at) })
  };
}

/**
 * @route   POST /api/bookings
 * @desc    Create and confirm a new booking with payment record
 * @access  Private (Authenticated guests)
 */
const createBooking = asyncHandler(async (req, res) => {
  const {
    property_id,
    check_in_date,
    check_out_date,
    num_guests = 1,
    num_adults = 1,
    num_children = 0,
    num_infants = 0,
    num_pets = 0,
    payment_method = 'card',
    guest_message = null
  } = req.body;

  if (!property_id || !check_in_date || !check_out_date) {
    return res.status(400).json({
      success: false,
      message: 'property_id, check_in_date, and check_out_date are required.',
      code: 'MISSING_BOOKING_FIELDS'
    });
  }

  // 1. Fetch property details
  const property = await propertyModel.getPropertyById(property_id);
  if (!property) {
    return res.status(404).json({
      success: false,
      message: 'Property not found.',
      code: 'PROPERTY_NOT_FOUND'
    });
  }

  // 2. Prevent host booking their own listing
  if (Number(property.host_id) === Number(req.user.id)) {
    return res.status(400).json({
      success: false,
      message: 'You cannot book your own property.',
      code: 'CANNOT_BOOK_OWN_PROPERTY'
    });
  }

  // 3. Verify availability (Task 6.9 & Double-booking prevention)
  const availCheck = await propertyModel.checkAvailability(property_id, check_in_date, check_out_date);
  if (!availCheck.is_available) {
    return res.status(400).json({
      success: false,
      message: 'The selected dates are no longer available for this property.',
      code: 'DATES_UNAVAILABLE'
    });
  }

  // 4. Calculate exact price on server-side
  const breakdown = await propertyModel.calculatePrice(
    property_id,
    check_in_date,
    check_out_date,
    num_guests
  );

  if (!breakdown) {
    return res.status(400).json({
      success: false,
      message: 'Failed to calculate price for the booking.',
      code: 'PRICE_CALC_FAILED'
    });
  }

  // 5. Generate unique booking code and transaction ID (Task 6.8)
  const bookingCode = generateBookingCode();
  const transactionId = generateTransactionId();

  // 6. Create booking record in database
  const booking = await bookingModel.createBooking({
    bookingCode,
    propertyId: property_id,
    guestId: req.user.id,
    hostId: property.host_id,
    checkInDate: check_in_date,
    checkOutDate: check_out_date,
    numGuests: parseInt(num_guests, 10) || 1,
    numAdults: parseInt(num_adults, 10) || 1,
    numChildren: parseInt(num_children, 10) || 0,
    numInfants: parseInt(num_infants, 10) || 0,
    numPets: parseInt(num_pets, 10) || 0,
    numNights: breakdown.num_nights,
    pricePerNight: breakdown.price_per_night,
    subtotal: breakdown.base_price,
    cleaningFee: breakdown.cleaning_fee,
    serviceFee: breakdown.service_fee,
    taxes: breakdown.taxes,
    discountAmount: breakdown.discount_amount,
    totalAmount: breakdown.total_price,
    currency: breakdown.currency || 'INR',
    bookingStatus: 'confirmed',
    paymentStatus: 'paid',
    paymentMethod: payment_method || 'card',
    guestMessage: guest_message,
    createdBy: req.user.id
  });

  if (!booking) {
    return res.status(500).json({
      success: false,
      message: 'Failed to create booking.',
      code: 'BOOKING_CREATION_FAILED'
    });
  }

  // 7. Record payment (Task 6.4)
  const payment = await paymentModel.createPayment({
    bookingId: booking.id,
    userId: req.user.id,
    amount: breakdown.total_price,
    paymentMethod: payment_method || 'card',
    paymentGateway: 'simulated',
    transactionId,
    paymentStatus: 'success',
    createdBy: req.user.id
  });

  res.status(201).json({
    success: true,
    data: {
      booking: formatBookingTimestamps(booking),
      payment: {
        id: payment?.id,
        transaction_id: transactionId,
        amount: breakdown.total_price,
        payment_method: payment_method,
        payment_status: 'success'
      }
    }
  });
});

/**
 * @route   GET /api/bookings/:id
 * @desc    Get booking details by ID
 * @access  Private (Guest, Host, Admin)
 */
const getBooking = asyncHandler(async (req, res) => {
  const bookingId = Number(req.params.id);
  const booking = await bookingModel.getBookingById(bookingId);

  if (!booking) {
    return res.status(404).json({
      success: false,
      message: 'Booking not found.',
      code: 'BOOKING_NOT_FOUND'
    });
  }

  // Check authorization
  const isAuthorized =
    Number(booking.guest_id) === Number(req.user.id) ||
    Number(booking.host_id) === Number(req.user.id) ||
    req.user.role === 'admin';

  if (!isAuthorized) {
    return res.status(403).json({
      success: false,
      message: 'You are not authorized to view this booking.',
      code: 'FORBIDDEN'
    });
  }

  res.status(200).json({
    success: true,
    data: {
      booking: formatBookingTimestamps(booking)
    }
  });
});

/**
 * @route   GET /api/bookings/my-trips
 * @desc    Get guest trips (upcoming, past, cancelled, or all)
 * @access  Private
 */
const getMyTrips = asyncHandler(async (req, res) => {
  const { filter = 'all' } = req.query;
  const trips = await bookingModel.listByGuest(req.user.id, filter);

  res.status(200).json({
    success: true,
    data: {
      trips: trips.map(formatBookingTimestamps)
    }
  });
});

/**
 * @route   GET /api/bookings/host/reservations
 * @desc    Get host reservations for their properties
 * @access  Private (Hosts only)
 */
const getHostReservations = asyncHandler(async (req, res) => {
  const { filter = 'all' } = req.query;
  const reservations = await bookingModel.listByHost(req.user.id, filter);

  res.status(200).json({
    success: true,
    data: {
      reservations: reservations.map(formatBookingTimestamps)
    }
  });
});

/**
 * @route   POST /api/bookings/:id/cancel
 * @desc    Cancel booking and release blocked dates
 * @access  Private (Guest, Host, Admin)
 */
const cancelBooking = asyncHandler(async (req, res) => {
  const bookingId = Number(req.params.id);
  const { reason = 'Cancelled by user' } = req.body;

  const existing = await bookingModel.getBookingById(bookingId);
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: 'Booking not found.',
      code: 'BOOKING_NOT_FOUND'
    });
  }

  // Check authorization
  const isAuthorized =
    Number(existing.guest_id) === Number(req.user.id) ||
    Number(existing.host_id) === Number(req.user.id) ||
    req.user.role === 'admin';

  if (!isAuthorized) {
    return res.status(403).json({
      success: false,
      message: 'You are not authorized to cancel this booking.',
      code: 'FORBIDDEN'
    });
  }

  const cancelledBooking = await bookingModel.cancelBooking(bookingId, req.user.id, reason);

  res.status(200).json({
    success: true,
    data: {
      booking: formatBookingTimestamps(cancelledBooking),
      message: 'Booking cancelled successfully. Refund has been initiated and dates are released.'
    }
  });
});

/**
 * @route   PUT /api/bookings/:id/confirm
 * @desc    Host confirms a pending booking
 * @access  Private (Host only)
 */
const confirmBooking = asyncHandler(async (req, res) => {
  const bookingId = Number(req.params.id);
  const existing = await bookingModel.getBookingById(bookingId);

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: 'Booking not found.',
      code: 'BOOKING_NOT_FOUND'
    });
  }

  if (Number(existing.host_id) !== Number(req.user.id) && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Only the host or an administrator can confirm this booking.',
      code: 'FORBIDDEN'
    });
  }

  await bookingModel.updateStatus(bookingId, 'confirmed', 'paid', req.user.id);
  const updated = await bookingModel.getBookingById(bookingId);

  res.status(200).json({
    success: true,
    data: {
      booking: formatBookingTimestamps(updated),
      message: 'Booking confirmed successfully.'
    }
  });
});

module.exports = {
  createBooking,
  getBooking,
  getMyTrips,
  getHostReservations,
  cancelBooking,
  confirmBooking
};
