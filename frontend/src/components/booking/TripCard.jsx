import React from 'react';
import { useNavigate } from 'react-router-dom';
import { IoCalendarOutline, IoLocationOutline, IoCloseCircleOutline } from 'react-icons/io5';

export default function TripCard({ trip, onCancelClick }) {
  const navigate = useNavigate();

  const coverImage = trip.property_cover_image || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80';
  const totalAmount = Number(trip.total_amount || 0).toLocaleString('en-IN');

  const checkInDate = new Date(trip.check_in_date);
  const checkOutDate = new Date(trip.check_out_date);
  const isPast = checkOutDate < new Date();
  const isCancelled = trip.booking_status === 'cancelled';

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col md:flex-row hover:shadow-md transition-shadow">
      {/* Property Image */}
      <div
        onClick={() => navigate(`/properties/${trip.property_id}`)}
        className="relative w-full md:w-64 h-48 md:h-auto flex-shrink-0 cursor-pointer overflow-hidden group bg-gray-100"
      >
        <img
          src={coverImage}
          alt={trip.property_title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-black text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
          {trip.booking_code}
        </div>
      </div>

      {/* Info Container */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          {/* Top Row: Status badge & Dates */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                isCancelled
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : isPast
                  ? 'bg-gray-100 text-gray-700'
                  : 'bg-green-50 text-green-700 border border-green-200'
              }`}
            >
              {isCancelled ? 'Cancelled' : isPast ? 'Completed' : 'Confirmed'}
            </span>

            <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
              <IoCalendarOutline className="w-4 h-4 text-gray-400" />
              <span>
                {checkInDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – {checkOutDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Title */}
          <h3
            onClick={() => navigate(`/properties/${trip.property_id}`)}
            className="text-base font-bold text-gray-900 hover:text-primary transition-colors cursor-pointer line-clamp-1"
          >
            {trip.property_title}
          </h3>

          {/* Location & Host */}
          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
            <IoLocationOutline className="w-4 h-4 text-gray-400" />
            <span>{trip.property_city}, {trip.property_state} · Hosted by {trip.host_first_name}</span>
          </p>

          <p className="text-xs text-gray-400 mt-2">
            {trip.num_nights} nights · {trip.num_guests} guests
          </p>
        </div>

        {/* Bottom Row: Price & Actions */}
        <div className="flex items-end justify-between pt-4 border-t border-gray-100 mt-4">
          <div>
            <span className="text-[11px] text-gray-400 block">Total paid</span>
            <span className="text-base font-bold text-gray-900">₹{totalAmount}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(`/booking/success/${trip.id}`)}
              className="px-3.5 py-1.5 border border-gray-300 rounded-lg text-xs font-semibold text-gray-800 hover:border-black transition-colors"
            >
              Details
            </button>

            {!isCancelled && !isPast && onCancelClick && (
              <button
                type="button"
                onClick={() => onCancelClick(trip)}
                className="px-3.5 py-1.5 border border-red-200 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-50 transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
