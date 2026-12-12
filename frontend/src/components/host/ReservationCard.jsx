import React from 'react';
import { Link } from 'react-router-dom';
import {
  IoCalendarOutline,
  IoPersonOutline,
  IoCashOutline,
  IoChatbubbleEllipsesOutline,
  IoCheckmarkCircleOutline,
  IoCloseCircleOutline
} from 'react-icons/io5';

const STATUS_BADGES = {
  confirmed: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Confirmed' },
  pending: { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Pending Request' },
  completed: { bg: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Completed' },
  cancelled: { bg: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Cancelled' }
};

export default function ReservationCard({
  reservation,
  onAccept,
  onDecline,
  actionLoading = false
}) {
  if (!reservation) return null;

  const guestName = `${reservation.guest_first_name || 'Guest'} ${reservation.guest_last_name || ''}`.trim();
  const guestInitials = (reservation.guest_first_name?.[0] || 'G').toUpperCase();
  const statusInfo = STATUS_BADGES[reservation.booking_status] || {
    bg: 'bg-gray-100 text-gray-700 border-gray-200',
    label: reservation.booking_status
  };

  const formattedPayout = Number(reservation.host_payout || 0).toLocaleString('en-IN');
  const formattedTotal = Number(reservation.total_amount || 0).toLocaleString('en-IN');

  const checkIn = reservation.check_in_date
    ? new Date(reservation.check_in_date).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : '';

  const checkOut = reservation.check_out_date
    ? new Date(reservation.check_out_date).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : '';

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
      {/* Left: Property & Guest Details */}
      <div className="flex items-start gap-4 flex-1 min-w-0">
        {/* Cover Photo */}
        {reservation.property_cover_image ? (
          <img
            src={reservation.property_cover_image}
            alt={reservation.property_title}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover flex-shrink-0 border border-gray-100"
          />
        ) : (
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 flex-shrink-0 text-xs">
            No photo
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${statusInfo.bg}`}
            >
              {statusInfo.label}
            </span>
            <span className="text-xs font-mono font-semibold text-gray-500">
              #{reservation.booking_code}
            </span>
          </div>

          <h4 className="font-bold text-sm sm:text-base text-gray-900 truncate">
            {reservation.property_title}
          </h4>

          {/* Dates & Guest summary */}
          <div className="flex items-center gap-4 text-xs text-gray-600 mt-2 flex-wrap">
            <div className="flex items-center gap-1.5 font-medium">
              <IoCalendarOutline className="w-4 h-4 text-gray-400" />
              <span>{checkIn} – {checkOut}</span>
              <span className="text-gray-400">({reservation.total_nights} nights)</span>
            </div>

            <div className="flex items-center gap-1.5 font-medium">
              <IoPersonOutline className="w-4 h-4 text-gray-400" />
              <span>{guestName} · {reservation.guests_count} guest(s)</span>
            </div>
          </div>

          {/* Guest message note if any */}
          {reservation.special_requests && (
            <p className="text-xs text-gray-500 italic mt-2 bg-gray-50 p-2 rounded-lg border border-gray-100 line-clamp-2">
              &ldquo;{reservation.special_requests}&rdquo;
            </p>
          )}
        </div>
      </div>

      {/* Right: Financials & Action Buttons */}
      <div className="flex md:flex-col items-center md:items-end justify-between w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-gray-100 gap-3">
        <div className="text-left md:text-right">
          <p className="text-xs text-gray-400 font-medium">Host Payout</p>
          <p className="text-lg sm:text-xl font-extrabold text-gray-900">
            ₹{formattedPayout}
          </p>
          <p className="text-[11px] text-gray-400">
            Total paid: ₹{formattedTotal}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {reservation.booking_status === 'pending' && onAccept && (
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => onAccept(reservation.id)}
              className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <IoCheckmarkCircleOutline className="w-4 h-4" />
              <span>Accept</span>
            </button>
          )}

          {reservation.booking_status === 'pending' && onDecline && (
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => onDecline(reservation.id)}
              className="flex items-center gap-1 border border-gray-300 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-gray-700 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <IoCloseCircleOutline className="w-4 h-4" />
              <span>Decline</span>
            </button>
          )}

          <Link
            to={`/inbox?conversationId=${reservation.property_id}`}
            title="Chat with guest"
            className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded-xl border border-gray-200 transition-colors"
          >
            <IoChatbubbleEllipsesOutline className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
