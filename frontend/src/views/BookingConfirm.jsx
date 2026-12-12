import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { IoChevronBack, IoStar, IoShieldCheckmarkOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';
import { propertyService } from '../services/property.service';
import { bookingService } from '../services/booking.service';
import { useAuth } from '../contexts/AuthContext';
import PaymentForm from '../components/booking/PaymentForm';

export default function BookingConfirm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const propertyId = searchParams.get('propertyId');
  const checkIn = searchParams.get('checkIn');
  const checkOut = searchParams.get('checkOut');
  const guests = parseInt(searchParams.get('guests') || '1', 10);
  const adults = parseInt(searchParams.get('adults') || '1', 10);
  const children = parseInt(searchParams.get('children') || '0', 10);
  const infants = parseInt(searchParams.get('infants') || '0', 10);

  const [property, setProperty] = useState(null);
  const [breakdown, setBreakdown] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Payment form state
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: '4532 •••• •••• 8892',
    expiry: '08/29',
    cvv: '842',
    cardholderName: user ? `${user.first_name} ${user.last_name}` : 'Priya Sharma'
  });
  const [guestMessage, setGuestMessage] = useState('');

  useEffect(() => {
    let isMounted = true;
    if (!propertyId || !checkIn || !checkOut) {
      toast.error('Invalid booking parameters. Returning to home.');
      navigate('/');
      return;
    }

    const loadDetails = async () => {
      setLoading(true);
      try {
        const [propData, priceData] = await Promise.all([
          propertyService.getFullDetail(propertyId),
          propertyService.calculatePrice(propertyId, { checkIn, checkOut, guests })
        ]);

        if (isMounted) {
          setProperty(propData);
          setBreakdown(priceData);
        }
      } catch (err) {
        console.error('Failed to load booking details:', err);
        toast.error('Could not retrieve booking details.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadDetails();
    return () => {
      isMounted = false;
    };
  }, [propertyId, checkIn, checkOut, guests, navigate]);

  const handleConfirmAndPay = async () => {
    if (!user) {
      toast.error('Please log in to confirm your booking.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        property_id: Number(propertyId),
        check_in_date: checkIn,
        check_out_date: checkOut,
        num_guests: guests,
        num_adults: adults,
        num_children: children,
        num_infants: infants,
        payment_method: paymentMethod,
        guest_message: guestMessage.trim() || null
      };

      const res = await bookingService.createBooking(payload);
      if (res?.success && res?.data?.booking) {
        toast.success('Reservation confirmed!');
        navigate(`/booking/success/${res.data.booking.id}`);
      } else {
        throw new Error(res?.message || 'Failed to complete booking');
      }
    } catch (err) {
      console.error('Booking failed:', err);
      toast.error(err.response?.data?.message || err.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 rounded w-1/4" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="h-40 bg-gray-100 rounded-xl" />
            <div className="h-60 bg-gray-100 rounded-xl" />
          </div>
          <div className="lg:col-span-5 h-80 bg-gray-100 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!property || !breakdown) return null;

  const coverImage = property.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80';
  const rating = property.avg_rating ? parseFloat(property.avg_rating).toFixed(2) : '4.95';

  return (
    <div className="min-h-screen bg-white pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6">
        {/* Back Link & Header */}
        <div className="flex items-center gap-3 mb-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <IoChevronBack className="w-5 h-5 text-gray-800" />
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Confirm and pay</h1>
        </div>

        {/* 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Form & Trip Details */}
          <div className="lg:col-span-7 space-y-8 divide-y divide-gray-200">
            {/* 1. Trip Details */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Your trip</h2>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Dates</h3>
                  <p className="text-sm text-gray-600 mt-0.5">
                    {new Date(checkIn).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – {new Date(checkOut).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/properties/${propertyId}`)}
                  className="text-sm font-semibold underline text-black hover:opacity-75"
                >
                  Edit
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Guests</h3>
                  <p className="text-sm text-gray-600 mt-0.5">
                    {guests} {guests === 1 ? 'guest' : 'guests'}
                    {infants > 0 ? `, ${infants} infant` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/properties/${propertyId}`)}
                  className="text-sm font-semibold underline text-black hover:opacity-75"
                >
                  Edit
                </button>
              </div>
            </div>

            {/* 2. Payment Method Form */}
            <div className="pt-8">
              <PaymentForm
                selectedMethod={paymentMethod}
                onMethodChange={(m) => setPaymentMethod(m)}
                paymentDetails={paymentDetails}
                onDetailsChange={(d) => setPaymentDetails(d)}
              />
            </div>

            {/* 3. Message to Host */}
            <div className="pt-8 space-y-3">
              <h2 className="text-xl font-bold text-gray-900">Required for your trip</h2>
              <div className="border border-gray-300 rounded-xl p-4 focus-within:border-black focus-within:ring-1 focus-within:ring-black">
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Message the Host (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder={`Hi ${property.host_first_name}! Tell them a bit about who's coming and what brings you to ${property.city}...`}
                  value={guestMessage}
                  onChange={(e) => setGuestMessage(e.target.value)}
                  className="w-full text-sm border-none p-0 focus:ring-0 text-gray-900 placeholder:text-gray-400 resize-none"
                />
              </div>
            </div>

            {/* 4. Cancellation Policy */}
            <div className="pt-8 space-y-2">
              <h2 className="text-lg font-bold text-gray-900">Cancellation policy</h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                <strong className="text-gray-900">Free cancellation for 48 hours.</strong> Cancel before check-in for a partial refund. Review the Host's full cancellation policy for details.
              </p>
            </div>

            {/* 5. Ground Rules */}
            <div className="pt-8 space-y-2">
              <h2 className="text-lg font-bold text-gray-900">Ground rules</h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                We ask every guest to remember a few simple things about what makes a great guest:
              </p>
              <ul className="text-xs sm:text-sm text-gray-600 list-disc list-inside space-y-1 pt-1">
                <li>Follow the house rules</li>
                <li>Treat your Host's home like your own</li>
              </ul>
            </div>

            {/* 6. Terms & Submit */}
            <div className="pt-8 space-y-6">
              <p className="text-xs text-gray-500 leading-relaxed">
                By selecting the button below, I agree to the{' '}
                <span className="underline font-medium text-black">Host's House Rules</span>,{' '}
                <span className="underline font-medium text-black">Ground rules for guests</span>, and{' '}
                <span className="underline font-medium text-black">Airbnb's Rebooking and Refund Policy</span>.
              </p>

              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmAndPay}
                className="w-full sm:w-auto px-10 py-3.5 bg-primary hover:bg-[#E00B41] disabled:opacity-50 text-white font-semibold text-base rounded-xl transition-all shadow-md active:scale-98"
              >
                {submitting ? 'Confirming reservation...' : 'Confirm and pay'}
              </button>
            </div>
          </div>

          {/* Right Column: Sticky Summary Card */}
          <div className="lg:col-span-5 sticky top-28">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xl p-6 space-y-6">
              {/* Property Snapshot */}
              <div className="flex gap-4 pb-6 border-b border-gray-200">
                <img
                  src={coverImage}
                  alt={property.title}
                  className="w-24 h-24 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                      {property.property_type?.replace('_', ' ')}
                    </span>
                    <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mt-0.5">
                      {property.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-semibold text-gray-900 mt-2">
                    <IoStar className="w-3.5 h-3.5 text-black fill-black" />
                    <span>{rating}</span>
                    <span className="text-gray-400 font-normal">({property.total_reviews} reviews)</span>
                  </div>
                </div>
              </div>

              {/* Protection Badge */}
              <div className="flex items-center gap-3 text-xs text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-100">
                <IoShieldCheckmarkOutline className="w-5 h-5 text-primary flex-shrink-0" />
                <span>
                  Your booking is protected by <strong>AirCover</strong>
                </span>
              </div>

              {/* Price Details Breakdown */}
              <div className="space-y-3 text-sm text-gray-700">
                <h3 className="font-bold text-base text-gray-900">Price details</h3>

                <div className="flex items-center justify-between">
                  <span>
                    ₹{Number(breakdown.price_per_night).toLocaleString('en-IN')} × {breakdown.num_nights} nights
                  </span>
                  <span>₹{Number(breakdown.base_price).toLocaleString('en-IN')}</span>
                </div>

                {Number(breakdown.cleaning_fee) > 0 && (
                  <div className="flex items-center justify-between">
                    <span>Cleaning fee</span>
                    <span>₹{Number(breakdown.cleaning_fee).toLocaleString('en-IN')}</span>
                  </div>
                )}

                {Number(breakdown.service_fee) > 0 && (
                  <div className="flex items-center justify-between">
                    <span>Airbnb service fee</span>
                    <span>₹{Number(breakdown.service_fee).toLocaleString('en-IN')}</span>
                  </div>
                )}

                {Number(breakdown.discount_amount) > 0 && (
                  <div className="flex items-center justify-between text-green-700 font-medium">
                    <span>Discount</span>
                    <span>-₹{Number(breakdown.discount_amount).toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span>Taxes (18% GST)</span>
                  <span>₹{Number(breakdown.taxes).toLocaleString('en-IN')}</span>
                </div>

                <div className="border-t border-gray-200 pt-3 flex items-center justify-between font-extrabold text-base text-gray-900">
                  <span>Total (INR)</span>
                  <span>₹{Number(breakdown.total_price).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
