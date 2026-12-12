import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, addDays } from 'date-fns';
import { IoStar, IoChevronDown } from 'react-icons/io5';
import { propertyService } from '../../services/property.service';
import PriceBreakdown from './PriceBreakdown';
import DatePicker from '../ui/DatePicker';
import Counter from '../ui/Counter';

export default function BookingWidget({ property, initialCheckIn = null, initialCheckOut = null, initialGuests = 1 }) {
  const navigate = useNavigate();

  // Initial dates
  const tomorrow = addDays(new Date(), 1);
  const fiveDaysLater = addDays(new Date(), 5);

  const [checkIn, setCheckIn] = useState(initialCheckIn ? new Date(initialCheckIn) : tomorrow);
  const [checkOut, setCheckOut] = useState(initialCheckOut ? new Date(initialCheckOut) : fiveDaysLater);
  const [adults, setAdults] = useState(initialGuests || 1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);

  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isGuestsOpen, setIsGuestsOpen] = useState(false);
  const [breakdown, setBreakdown] = useState(null);
  const [loadingPrice, setLoadingPrice] = useState(false);

  const datePickerRef = useRef(null);
  const guestsRef = useRef(null);

  const totalGuests = adults + children;

  // Recalculate price when dates or guests change
  useEffect(() => {
    let isMounted = true;
    if (!checkIn || !checkOut || !property?.id) return;

    const fetchPrice = async () => {
      setLoadingPrice(true);
      try {
        const formattedCheckIn = format(checkIn, 'yyyy-MM-dd');
        const formattedCheckOut = format(checkOut, 'yyyy-MM-dd');
        const res = await propertyService.calculatePrice(property.id, {
          checkIn: formattedCheckIn,
          checkOut: formattedCheckOut,
          guests: totalGuests
        });
        if (isMounted) setBreakdown(res);
      } catch (err) {
        console.error('Price calculation failed:', err);
      } finally {
        if (isMounted) setLoadingPrice(false);
      }
    };

    fetchPrice();
    return () => {
      isMounted = false;
    };
  }, [property?.id, checkIn, checkOut, totalGuests]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(event) {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target)) {
        setIsDatePickerOpen(false);
      }
      if (guestsRef.current && !guestsRef.current.contains(event.target)) {
        setIsGuestsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDatesChange = (newCheckIn, newCheckOut) => {
    setCheckIn(newCheckIn);
    setCheckOut(newCheckOut);
    if (newCheckIn && newCheckOut) {
      setIsDatePickerOpen(false);
    }
  };

  const handleReserveClick = () => {
    if (!checkIn || !checkOut) {
      setIsDatePickerOpen(true);
      return;
    }
    const params = new URLSearchParams({
      propertyId: property.id,
      checkIn: format(checkIn, 'yyyy-MM-dd'),
      checkOut: format(checkOut, 'yyyy-MM-dd'),
      guests: String(totalGuests),
      adults: String(adults),
      children: String(children),
      infants: String(infants)
    });
    navigate(`/booking/confirm?${params.toString()}`);
  };

  const formattedPrice = Number(property.price_per_night || 0).toLocaleString('en-IN');
  const rating = property.avg_rating ? parseFloat(property.avg_rating).toFixed(2) : null;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-xl p-6 relative">
      {/* Header: Price & Rating */}
      <div className="flex items-baseline justify-between mb-6">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-gray-900">₹{formattedPrice}</span>
          <span className="text-sm text-gray-500 font-normal">night</span>
        </div>

        {rating ? (
          <div className="flex items-center gap-1 text-sm font-semibold text-gray-900">
            <IoStar className="w-4 h-4 text-black fill-black" />
            <span>{rating}</span>
            <span className="text-gray-400 font-normal">· {property.total_reviews} reviews</span>
          </div>
        ) : (
          <span className="text-xs text-gray-500">New listing</span>
        )}
      </div>

      {/* Inputs Capsule */}
      <div className="border border-gray-300 rounded-xl overflow-hidden mb-4 relative">
        {/* Dates Top Half */}
        <div
          onClick={() => {
            setIsDatePickerOpen(!isDatePickerOpen);
            setIsGuestsOpen(false);
          }}
          className="grid grid-cols-2 divide-x divide-gray-300 border-b border-gray-300 cursor-pointer hover:bg-gray-50 transition-colors"
        >
          <div className="p-3">
            <p className="text-[10px] font-bold text-gray-800 tracking-wider uppercase">Check-in</p>
            <p className="text-xs font-medium text-gray-900 mt-0.5">
              {checkIn ? format(checkIn, 'dd/MM/yyyy') : 'Add date'}
            </p>
          </div>
          <div className="p-3">
            <p className="text-[10px] font-bold text-gray-800 tracking-wider uppercase">Checkout</p>
            <p className="text-xs font-medium text-gray-900 mt-0.5">
              {checkOut ? format(checkOut, 'dd/MM/yyyy') : 'Add date'}
            </p>
          </div>
        </div>

        {/* Guests Bottom Half */}
        <div
          onClick={() => {
            setIsGuestsOpen(!isGuestsOpen);
            setIsDatePickerOpen(false);
          }}
          className="p-3 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
        >
          <div>
            <p className="text-[10px] font-bold text-gray-800 tracking-wider uppercase">Guests</p>
            <p className="text-xs font-medium text-gray-900 mt-0.5">
              {totalGuests} {totalGuests === 1 ? 'guest' : 'guests'}
              {infants > 0 ? `, ${infants} ${infants === 1 ? 'infant' : 'infants'}` : ''}
            </p>
          </div>
          <IoChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isGuestsOpen ? 'rotate-180' : ''}`} />
        </div>

        {/* Datepicker Popover */}
        {isDatePickerOpen && (
          <div
            ref={datePickerRef}
            className="absolute top-full left-0 right-0 sm:right-auto z-40 bg-white shadow-2xl rounded-2xl border border-gray-200 p-4 mt-2"
          >
            <DatePicker
              checkIn={checkIn}
              checkOut={checkOut}
              onChange={handleDatesChange}
              onClose={() => setIsDatePickerOpen(false)}
            />
          </div>
        )}

        {/* Guests Dropdown Popover */}
        {isGuestsOpen && (
          <div
            ref={guestsRef}
            className="absolute top-full right-0 left-0 z-40 bg-white shadow-2xl rounded-2xl border border-gray-200 p-4 mt-2 divide-y divide-gray-100"
          >
            <Counter
              title="Adults"
              subtitle="Age 13+"
              value={adults}
              minValue={1}
              maxValue={property.max_guests || 16}
              onChange={(val) => setAdults(val)}
            />
            <Counter
              title="Children"
              subtitle="Ages 2–12"
              value={children}
              minValue={0}
              maxValue={Math.max(0, (property.max_guests || 16) - adults)}
              onChange={(val) => setChildren(val)}
            />
            <Counter
              title="Infants"
              subtitle="Under 2"
              value={infants}
              minValue={0}
              maxValue={5}
              onChange={(val) => setInfants(val)}
            />
            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={() => setIsGuestsOpen(false)}
                className="text-xs font-bold underline text-black hover:opacity-75"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Reserve Button */}
      <button
        type="button"
        onClick={handleReserveClick}
        className="w-full bg-primary hover:bg-[#E00B41] text-white font-semibold py-3.5 rounded-xl transition-all shadow-md active:scale-98 text-base font-sans"
      >
        Reserve
      </button>

      <p className="text-center text-xs text-gray-500 mt-3">
        You won't be charged yet
      </p>

      {/* Dynamic Price Breakdown */}
      {breakdown && <PriceBreakdown breakdown={breakdown} />}
    </div>
  );
}
