import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  IoCheckmarkCircle,
  IoCopyOutline,
  IoCalendarOutline,
  IoPrintOutline,
  IoLocationOutline,
  IoPersonOutline,
  IoCardOutline
} from 'react-icons/io5';
import toast from 'react-hot-toast';
import { bookingService } from '../services/booking.service';

export default function BookingSuccess() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchBooking = async () => {
      setLoading(true);
      try {
        const data = await bookingService.getBooking(id);
        if (isMounted) setBooking(data);
      } catch (err) {
        console.error('Failed to fetch booking confirmation:', err);
        toast.error('Unable to retrieve booking confirmation.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchBooking();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const copyBookingCode = () => {
    if (booking?.booking_code) {
      navigator.clipboard?.writeText(booking.booking_code);
      toast.success('Booking code copied to clipboard!');
    }
  };

  const handleAddToCalendar = () => {
    if (!booking) return;
    const title = encodeURIComponent(`Stay at ${booking.property_title}`);
    const details = encodeURIComponent(
      `Booking code: ${booking.booking_code}\nHost: ${booking.host_first_name} ${booking.host_last_name}\nAddress: ${booking.property_address}, ${booking.property_city}`
    );
    const location = encodeURIComponent(`${booking.property_city}, ${booking.property_state}`);
    const checkInDate = booking.check_in_date ? new Date(booking.check_in_date).toISOString().replace(/-|:|\.\d\d\d/g, '').slice(0, 8) : '';
    const checkOutDate = booking.check_out_date ? new Date(booking.check_out_date).toISOString().replace(/-|:|\.\d\d\d/g, '').slice(0, 8) : '';

    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}&dates=${checkInDate}/${checkOutDate}`;
    window.open(googleCalendarUrl, '_blank');
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center animate-pulse space-y-4">
        <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto" />
        <div className="h-8 bg-gray-200 rounded w-1/2 mx-auto" />
        <div className="h-64 bg-gray-100 rounded-2xl" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Reservation not found</h2>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-4 bg-black text-white px-6 py-2.5 rounded-xl font-semibold text-sm"
        >
          Return to home
        </button>
      </div>
    );
  }

  const coverImage = booking.property_cover_image || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80';
  const totalAmount = Number(booking.total_amount || 0).toLocaleString('en-IN');

  return (
    <div className="min-h-screen bg-gray-50/60 py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Success Banner */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600 mb-3 shadow-inner">
            <IoCheckmarkCircle className="w-10 h-10" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-green-700 bg-green-50 px-3 py-1 rounded-full border border-green-200">
            Booking Confirmed
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            You're going to {booking.property_city}!
          </h1>
          <p className="text-sm text-gray-500">
            We've sent the confirmation details and receipt to your email address.
          </p>
        </div>

        {/* Booking Code Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Confirmation Code
            </span>
            <p className="text-2xl font-black text-gray-900 tracking-wider mt-0.5">
              {booking.booking_code}
            </p>
          </div>
          <button
            type="button"
            onClick={copyBookingCode}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold hover:border-black transition-colors"
          >
            <IoCopyOutline className="w-4 h-4" />
            <span>Copy code</span>
          </button>
        </div>

        {/* Detailed Reservation Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden divide-y divide-gray-100">
          {/* Property snippet */}
          <div className="p-6 flex gap-4 items-center">
            <img
              src={coverImage}
              alt={booking.property_title}
              className="w-24 h-24 rounded-xl object-cover flex-shrink-0"
            />
            <div>
              <h3 className="font-bold text-base text-gray-900 line-clamp-1">
                {booking.property_title}
              </h3>
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                <IoLocationOutline className="w-4 h-4 text-gray-400" />
                <span>{booking.property_address}, {booking.property_city}, {booking.property_state}</span>
              </p>
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                <IoPersonOutline className="w-4 h-4 text-gray-400" />
                <span>Hosted by {booking.host_first_name} {booking.host_last_name}</span>
              </p>
            </div>
          </div>

          {/* Dates & Times */}
          <div className="p-6 grid grid-cols-2 divide-x divide-gray-100 text-sm">
            <div className="pr-4">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Check-in</span>
              <p className="font-semibold text-gray-900 mt-1">
                {new Date(booking.check_in_date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">After {booking.check_in_time || '14:00'}</p>
            </div>
            <div className="pl-4">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Checkout</span>
              <p className="font-semibold text-gray-900 mt-1">
                {new Date(booking.check_out_date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">Before {booking.check_out_time || '11:00'}</p>
            </div>
          </div>

          {/* Guests & Payment info */}
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Guests</span>
              <p className="font-semibold text-gray-900 mt-1">
                {booking.num_guests} {booking.num_guests === 1 ? 'guest' : 'guests'} ({booking.num_adults} adults{booking.num_children > 0 ? `, ${booking.num_children} children` : ''})
              </p>
            </div>

            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Paid</span>
              <p className="font-bold text-gray-900 mt-1 flex items-center gap-1.5">
                <IoCardOutline className="w-4 h-4 text-gray-500" />
                <span>₹{totalAmount}</span>
                <span className="text-xs font-normal text-green-700 bg-green-50 px-2 py-0.5 rounded">
                  Paid ({booking.payment_method?.toUpperCase() || 'CARD'})
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={handleAddToCalendar}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-300 rounded-xl text-xs font-semibold text-gray-900 hover:border-black transition-colors shadow-sm"
          >
            <IoCalendarOutline className="w-4 h-4 text-gray-700" />
            <span>Add to calendar</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-300 rounded-xl text-xs font-semibold text-gray-900 hover:border-black transition-colors shadow-sm"
          >
            <IoPrintOutline className="w-4 h-4 text-gray-700" />
            <span>Print receipt</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/my-trips')}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-black hover:bg-gray-800 rounded-xl text-xs font-semibold text-white transition-colors shadow-sm"
          >
            <span>View in My Trips</span>
          </button>
        </div>
      </div>
    </div>
  );
}
