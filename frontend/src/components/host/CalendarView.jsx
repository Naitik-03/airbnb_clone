import React, { useState, useMemo } from 'react';
import {
  IoChevronBack,
  IoChevronForward,
  IoLockClosedOutline,
  IoLockOpenOutline,
  IoPricetagOutline,
  IoClose
} from 'react-icons/io5';
import toast from 'react-hot-toast';

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarView({
  property,
  overrides = [],
  bookings = [],
  onSaveOverride,
  onBatchOverride,
  actionLoading = false
}) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [customPriceInput, setCustomPriceInput] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Create lookup maps for fast cell rendering
  const overridesMap = useMemo(() => {
    const map = new Map();
    overrides.forEach((o) => {
      // Normalize date string 'YYYY-MM-DD'
      const dateKey = String(o.date).slice(0, 10);
      map.set(dateKey, o);
    });
    return map;
  }, [overrides]);

  const bookedRanges = useMemo(() => {
    return bookings.map((b) => ({
      id: b.id,
      code: b.booking_code,
      guest: `${b.guest_first_name || ''} ${b.guest_last_name || ''}`.trim(),
      checkIn: String(b.check_in_date).slice(0, 10),
      checkOut: String(b.check_out_date).slice(0, 10),
      status: b.booking_status
    }));
  }, [bookings]);

  // Calendar math for grid
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const monthLabel = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  const getDayInfo = (dayNum) => {
    const monthStr = String(month + 1).padStart(2, '0');
    const dayStr = String(dayNum).padStart(2, '0');
    const dateKey = `${year}-${monthStr}-${dayStr}`;

    const override = overridesMap.get(dateKey);
    const booking = bookedRanges.find(
      (b) => dateKey >= b.checkIn && dateKey < b.checkOut
    );

    const isBlocked = override ? override.is_available === 0 : false;
    const price = override?.custom_price
      ? Number(override.custom_price)
      : Number(property?.price_per_night || 0);
    const hasCustomPrice = !!override?.custom_price;

    return {
      dateKey,
      override,
      booking,
      isBlocked,
      price,
      hasCustomPrice
    };
  };

  const handleCellClick = (dayInfo) => {
    if (dayInfo.booking) {
      toast('This date is already reserved by a guest.', { icon: 'ℹ️' });
      return;
    }
    setSelectedDateStr(dayInfo.dateKey);
    setIsAvailable(!dayInfo.isBlocked);
    setCustomPriceInput(dayInfo.hasCustomPrice ? String(dayInfo.price) : '');
    setModalOpen(true);
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    if (!selectedDateStr) return;

    const priceVal = customPriceInput.trim() ? parseFloat(customPriceInput) : null;

    try {
      if (onSaveOverride) {
        await onSaveOverride({
          date: selectedDateStr,
          is_available: isAvailable,
          custom_price: priceVal
        });
      }
      setModalOpen(false);
    } catch {
      // Error handled by parent
    }
  };

  const handleResetToDefault = async () => {
    if (!selectedDateStr) return;
    try {
      if (onSaveOverride) {
        await onSaveOverride({
          date: selectedDateStr,
          is_available: true,
          custom_price: null
        });
      }
      setModalOpen(false);
    } catch {
      // Error handled by parent
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-xs">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-100">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
            {monthLabel}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Default base price: ₹{Number(property?.price_per_night || 0).toLocaleString('en-IN')} / night
          </p>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-2.5 rounded-full border border-gray-200 hover:bg-gray-100 transition-colors text-gray-700"
            aria-label="Previous month"
          >
            <IoChevronBack className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-2.5 rounded-full border border-gray-200 hover:bg-gray-100 transition-colors text-gray-700"
            aria-label="Next month"
          >
            <IoChevronForward className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-4 pb-2 text-center">
        {DAYS_OF_WEEK.map((day) => (
          <div key={day} className="text-xs font-bold text-gray-400 uppercase tracking-wider py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {/* Leading empty cells */}
        {Array.from({ length: firstDayIndex }).map((_, idx) => (
          <div key={`empty-${idx}`} className="h-20 sm:h-28 rounded-2xl bg-gray-50/40" />
        ))}

        {/* Days of Month */}
        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const dayNum = idx + 1;
          const dayInfo = getDayInfo(dayNum);
          const isToday =
            new Date().toDateString() === new Date(year, month, dayNum).toDateString();

          return (
            <button
              key={dayInfo.dateKey}
              type="button"
              onClick={() => handleCellClick(dayInfo)}
              className={`h-20 sm:h-28 rounded-2xl border p-2 sm:p-2.5 flex flex-col justify-between text-left transition-all relative overflow-hidden group ${
                dayInfo.booking
                  ? 'bg-amber-50/70 border-amber-200 cursor-default'
                  : dayInfo.isBlocked
                  ? 'bg-gray-100 border-gray-200 opacity-70'
                  : 'bg-white border-gray-200 hover:border-black hover:shadow-md cursor-pointer'
              } ${isToday ? 'ring-2 ring-black' : ''}`}
            >
              {/* Day Number + Badge */}
              <div className="flex items-center justify-between w-full">
                <span
                  className={`text-xs sm:text-sm font-bold ${
                    isToday
                      ? 'bg-black text-white w-6 h-6 rounded-full flex items-center justify-center -m-1'
                      : dayInfo.isBlocked
                      ? 'text-gray-400 line-through'
                      : 'text-gray-900'
                  }`}
                >
                  {dayNum}
                </span>

                {dayInfo.isBlocked && (
                  <IoLockClosedOutline className="w-3.5 h-3.5 text-gray-400" />
                )}
                {dayInfo.hasCustomPrice && !dayInfo.isBlocked && !dayInfo.booking && (
                  <span className="w-2 h-2 rounded-full bg-primary" title="Custom Price" />
                )}
              </div>

              {/* Status or Price */}
              <div className="w-full">
                {dayInfo.booking ? (
                  <div className="bg-amber-200/80 text-amber-900 rounded-md px-1.5 py-0.5 text-[10px] font-bold truncate">
                    Booked: {dayInfo.booking.guest || dayInfo.booking.code}
                  </div>
                ) : dayInfo.isBlocked ? (
                  <span className="text-[10px] sm:text-xs font-semibold text-gray-400">
                    Blocked
                  </span>
                ) : (
                  <div className="flex items-center gap-1">
                    <span
                      className={`text-xs sm:text-sm font-extrabold ${
                        dayInfo.hasCustomPrice ? 'text-primary' : 'text-gray-900'
                      }`}
                    >
                      ₹{Math.round(dayInfo.price / 1000)}k
                    </span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 flex-wrap gap-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-md bg-white border border-gray-300" />
            <span>Available</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-md bg-amber-100 border border-amber-300" />
            <span>Booked</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-md bg-gray-200 border border-gray-300" />
            <span>Blocked</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary" />
            <span>Custom Price</span>
          </div>
        </div>

        <p className="text-gray-400">Click any date to block/unblock or change nightly price</p>
      </div>

      {/* Quick Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 overflow-hidden animate-scaleUp space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Edit Date</h3>
                <p className="text-xs text-gray-400 font-mono mt-0.5">{selectedDateStr}</p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-full hover:bg-gray-100 text-gray-600"
              >
                <IoClose className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-5">
              {/* Availability Toggle */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  Availability Status
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAvailable(true)}
                    className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                      isAvailable
                        ? 'border-black bg-black text-white shadow-xs'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <IoLockOpenOutline className="w-4 h-4" />
                    <span>Available</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAvailable(false)}
                    className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                      !isAvailable
                        ? 'border-black bg-black text-white shadow-xs'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <IoLockClosedOutline className="w-4 h-4" />
                    <span>Block Date</span>
                  </button>
                </div>
              </div>

              {/* Custom Nightly Price */}
              {isAvailable && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Custom Nightly Price (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 font-semibold text-sm">
                      ₹
                    </span>
                    <input
                      type="number"
                      min={500}
                      step={100}
                      value={customPriceInput}
                      onChange={(e) => setCustomPriceInput(e.target.value)}
                      placeholder={`Default: ₹${property?.price_per_night || 0}`}
                      className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent font-medium"
                    />
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Leave blank to use the listing default base price.
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleResetToDefault}
                  disabled={actionLoading}
                  className="flex-1 py-3 border border-gray-300 rounded-xl text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Reset Default
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 py-3 bg-black hover:bg-gray-800 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
