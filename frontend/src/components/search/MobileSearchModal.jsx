import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
  FiSearch,
  FiX,
  FiMapPin,
  FiCalendar,
  FiUsers,
  FiChevronLeft
} from 'react-icons/fi';
import Counter from '../ui/Counter';

const POPULAR_DESTINATIONS = [
  { city: 'Goa', state: 'Goa', subtitle: 'Sun, sand & beaches' },
  { city: 'Lonavala', state: 'Maharashtra', subtitle: 'Scenic mountain valley' },
  { city: 'Manali', state: 'Himachal Pradesh', subtitle: 'Snow peaks & pine forests' },
  { city: 'Udaipur', state: 'Rajasthan', subtitle: 'Royal lakes & heritage' },
  { city: 'Rishikesh', state: 'Uttarakhand', subtitle: 'Riverside tranquility' },
  { city: 'Kumarakom', state: 'Kerala', subtitle: 'Backwaters & houseboats' },
  { city: 'Gulmarg', state: 'Jammu & Kashmir', subtitle: 'Alpine skiing & snow' },
  { city: 'Alibaug', state: 'Maharashtra', subtitle: 'Coastal getaway' }
];

export default function MobileSearchModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState('where'); // 'where' | 'when' | 'who'
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState({
    adults: 1,
    children: 0,
    infants: 0,
    pets: 0
  });

  if (!isOpen) return null;

  const totalGuests = guests.adults + guests.children;

  const handleClearAll = () => {
    setLocation('');
    setCheckIn('');
    setCheckOut('');
    setGuests({ adults: 1, children: 0, infants: 0, pets: 0 });
    setActiveStep('where');
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (location.trim()) params.append('location', location.trim());
    if (checkIn) params.append('checkIn', checkIn);
    if (checkOut) params.append('checkOut', checkOut);
    if (totalGuests > 1) params.append('guests', totalGuests.toString());

    onClose();
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col animate-fadeIn md:hidden">
      {/* Top Bar */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <button
          onClick={onClose}
          className="p-2 rounded-full hover:bg-gray-100 text-gray-700"
        >
          <FiX className="w-5 h-5" />
        </button>

        <span className="font-bold text-sm text-gray-900">Search Stays</span>

        <button
          onClick={handleClearAll}
          className="text-xs font-semibold text-gray-500 hover:text-black underline"
        >
          Clear
        </button>
      </div>

      {/* Main Form Accordion */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Step 1: Where */}
        <div
          className={`rounded-3xl border transition-all ${
            activeStep === 'where'
              ? 'bg-white border-black p-5 shadow-md'
              : 'bg-gray-50 border-gray-200 p-4'
          }`}
          onClick={() => setActiveStep('where')}
        >
          {activeStep === 'where' ? (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-gray-900">Where to?</h2>
              <div className="relative">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  autoFocus
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Search destinations across India..."
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Suggested Destinations
                </p>
                <div className="space-y-1">
                  {POPULAR_DESTINATIONS.map((d) => (
                    <button
                      key={d.city}
                      type="button"
                      onClick={() => {
                        setLocation(d.city);
                        setActiveStep('when');
                      }}
                      className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 text-left transition-colors"
                    >
                      <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600 flex-shrink-0">
                        <FiMapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{d.city}, {d.state}</p>
                        <p className="text-xs text-gray-400">{d.subtitle}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400">Where</span>
              <span className="text-sm font-bold text-gray-900 truncate">
                {location || "I'm flexible"}
              </span>
            </div>
          )}
        </div>

        {/* Step 2: When */}
        <div
          className={`rounded-3xl border transition-all ${
            activeStep === 'when'
              ? 'bg-white border-black p-5 shadow-md'
              : 'bg-gray-50 border-gray-200 p-4'
          }`}
          onClick={() => setActiveStep('when')}
        >
          {activeStep === 'when' ? (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-gray-900">When's your trip?</h2>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Check-in</label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Check-out</label>
                  <input
                    type="date"
                    value={checkOut}
                    min={checkIn || undefined}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400">When</span>
              <span className="text-sm font-bold text-gray-900">
                {checkIn ? `${checkIn} → ${checkOut || '...'}` : 'Add dates'}
              </span>
            </div>
          )}
        </div>

        {/* Step 3: Who */}
        <div
          className={`rounded-3xl border transition-all ${
            activeStep === 'who'
              ? 'bg-white border-black p-5 shadow-md'
              : 'bg-gray-50 border-gray-200 p-4'
          }`}
          onClick={() => setActiveStep('who')}
        >
          {activeStep === 'who' ? (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-gray-900">Who's coming?</h2>

              <div className="space-y-4 divide-y divide-gray-100">
                <div className="pt-2 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-900">Adults</p>
                    <p className="text-xs text-gray-400">Ages 13 or above</p>
                  </div>
                  <Counter
                    value={guests.adults}
                    onChange={(val) => setGuests((prev) => ({ ...prev, adults: val }))}
                    min={1}
                    max={16}
                  />
                </div>

                <div className="pt-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-900">Children</p>
                    <p className="text-xs text-gray-400">Ages 2–12</p>
                  </div>
                  <Counter
                    value={guests.children}
                    onChange={(val) => setGuests((prev) => ({ ...prev, children: val }))}
                    min={0}
                    max={10}
                  />
                </div>

                <div className="pt-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-900">Infants</p>
                    <p className="text-xs text-gray-400">Under 2</p>
                  </div>
                  <Counter
                    value={guests.infants}
                    onChange={(val) => setGuests((prev) => ({ ...prev, infants: val }))}
                    min={0}
                    max={5}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400">Who</span>
              <span className="text-sm font-bold text-gray-900">
                {totalGuests > 1 ? `${totalGuests} guests` : '1 guest'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Floating Bar */}
      <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white pb-safe">
        <button
          onClick={handleClearAll}
          className="text-xs font-bold text-gray-600 underline px-2 py-1"
        >
          Clear all
        </button>

        <button
          onClick={handleSearch}
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-7 py-3 rounded-2xl text-sm font-bold transition-all shadow-md active:scale-95"
        >
          <FiSearch className="w-4 h-4" />
          Search
        </button>
      </div>
    </div>
  );
}
