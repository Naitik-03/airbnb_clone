import { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { FiSearch, FiMapPin, FiX } from 'react-icons/fi';
import Counter from '../ui/Counter';
import DatePicker from '../ui/DatePicker';

const popularDestinations = [
  { city: 'Goa', state: 'Goa', subtitle: 'Sun, sand & beaches' },
  { city: 'Lonavala', state: 'Maharashtra', subtitle: 'Scenic mountain valley' },
  { city: 'Manali', state: 'Himachal Pradesh', subtitle: 'Snow peaks & pine forests' },
  { city: 'Udaipur', state: 'Rajasthan', subtitle: 'Royal lakes & heritage' },
  { city: 'Alibaug', state: 'Maharashtra', subtitle: 'Coastal getaway' },
  { city: 'Rishikesh', state: 'Uttarakhand', subtitle: 'Riverside tranquility' },
];

const SearchBar = ({ onSearch }) => {
  const [activeTab, setActiveTab] = useState(null); // 'where' | 'checkIn' | 'checkOut' | 'who' | null
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);
  const [guests, setGuests] = useState({
    adults: 1,
    children: 0,
    infants: 0,
    pets: 0,
  });

  const searchBarRef = useRef(null);

  // Close active dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBarRef.current && !searchBarRef.current.contains(e.target)) {
        setActiveTab(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalGuests = guests.adults + guests.children;
  const guestSummary =
    totalGuests === 1
      ? '1 guest'
      : totalGuests > 1
      ? `${totalGuests} guests`
      : 'Add guests';

  const handleDateChange = (start, end) => {
    setCheckIn(start);
    setCheckOut(end);
    if (start && !end) {
      setActiveTab('checkOut');
    } else if (start && end) {
      setActiveTab('who');
    }
  };

  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    setActiveTab(null);
    if (onSearch) {
      onSearch({
        location: location.trim(),
        checkIn,
        checkOut,
        guests: totalGuests,
      });
    }
  };

  return (
    <div ref={searchBarRef} className="relative w-full max-w-4xl mx-auto">
      {/* Capsule Search Bar Container */}
      <div
        className={`bg-white border rounded-full transition-all shadow-search-bar flex items-center justify-between p-1.5 ${
          activeTab ? 'border-airbnb-dark ring-4 ring-black/5 bg-gray-50' : 'border-airbnb-border hover:border-airbnb-border'
        }`}
      >
        {/* Segment 1: Where */}
        <div
          onClick={() => setActiveTab('where')}
          className={`flex-1 px-6 py-2.5 rounded-full cursor-pointer transition-colors ${
            activeTab === 'where' ? 'bg-white shadow-airbnb' : 'hover:bg-airbnb-hover'
          }`}
        >
          <div className="text-[11px] font-bold text-airbnb-dark uppercase tracking-wider">
            Where
          </div>
          <input
            type="text"
            placeholder="Search destinations"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full text-xs font-medium text-airbnb-dark placeholder:text-airbnb-light focus:outline-none bg-transparent truncate"
          />
        </div>

        <div className="h-8 w-px bg-airbnb-border" />

        {/* Segment 2: Check in */}
        <div
          onClick={() => setActiveTab('checkIn')}
          className={`px-5 py-2.5 rounded-full cursor-pointer transition-colors ${
            activeTab === 'checkIn' ? 'bg-white shadow-airbnb' : 'hover:bg-airbnb-hover'
          }`}
        >
          <div className="text-[11px] font-bold text-airbnb-dark uppercase tracking-wider">
            Check in
          </div>
          <div className="text-xs font-medium text-airbnb-dark truncate">
            {checkIn ? format(checkIn, 'dd MMM') : <span className="text-airbnb-light font-normal">Add dates</span>}
          </div>
        </div>

        <div className="h-8 w-px bg-airbnb-border" />

        {/* Segment 3: Check out */}
        <div
          onClick={() => setActiveTab('checkOut')}
          className={`px-5 py-2.5 rounded-full cursor-pointer transition-colors ${
            activeTab === 'checkOut' ? 'bg-white shadow-airbnb' : 'hover:bg-airbnb-hover'
          }`}
        >
          <div className="text-[11px] font-bold text-airbnb-dark uppercase tracking-wider">
            Check out
          </div>
          <div className="text-xs font-medium text-airbnb-dark truncate">
            {checkOut ? format(checkOut, 'dd MMM') : <span className="text-airbnb-light font-normal">Add dates</span>}
          </div>
        </div>

        <div className="h-8 w-px bg-airbnb-border" />

        {/* Segment 4: Who & Search Button */}
        <div
          onClick={() => setActiveTab('who')}
          className={`flex-1 pl-5 pr-2 py-1.5 rounded-full cursor-pointer flex items-center justify-between transition-colors ${
            activeTab === 'who' ? 'bg-white shadow-airbnb' : 'hover:bg-airbnb-hover'
          }`}
        >
          <div>
            <div className="text-[11px] font-bold text-airbnb-dark uppercase tracking-wider">
              Who
            </div>
            <div className="text-xs font-medium text-airbnb-dark truncate">
              {guestSummary}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSearchSubmit}
            className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white p-3 rounded-full font-semibold shadow-sm transition-all transform active:scale-95 ml-2 cursor-pointer"
          >
            <FiSearch size={16} />
            <span className="hidden lg:inline text-xs font-bold pr-1">Search</span>
          </button>
        </div>
      </div>

      {/* DROPDOWN PANELS */}
      {/* 1. Destination Dropdown */}
      {activeTab === 'where' && (
        <div className="absolute left-0 mt-3 w-full sm:w-96 bg-white rounded-3xl shadow-airbnb-card border border-airbnb-border p-6 z-50 animate-fade-in">
          <h4 className="text-xs font-bold uppercase tracking-wider text-airbnb-light mb-4">
            Popular destinations in India
          </h4>
          <div className="space-y-2">
            {popularDestinations.map((dest) => (
              <div
                key={dest.city}
                onClick={() => {
                  setLocation(dest.city);
                  setActiveTab('checkIn');
                }}
                className="flex items-center gap-3 p-3 rounded-2xl hover:bg-airbnb-hover cursor-pointer transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-airbnb-surface flex items-center justify-center text-airbnb-dark">
                  <FiMapPin size={20} className="text-primary" />
                </div>
                <div>
                  <div className="font-semibold text-sm text-airbnb-dark">
                    {dest.city}, {dest.state}
                  </div>
                  <div className="text-xs text-airbnb-light">{dest.subtitle}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. DatePicker Dropdown */}
      {(activeTab === 'checkIn' || activeTab === 'checkOut') && (
        <div className="absolute left-1/2 -translate-x-1/2 mt-3 z-50">
          <DatePicker
            checkIn={checkIn}
            checkOut={checkOut}
            onChange={handleDateChange}
            onClose={() => setActiveTab(null)}
          />
        </div>
      )}

      {/* 3. Who / Guests Dropdown */}
      {activeTab === 'who' && (
        <div className="absolute right-0 mt-3 w-80 bg-white rounded-3xl shadow-airbnb-card border border-airbnb-border p-6 z-50 animate-fade-in">
          <div className="space-y-3 divide-y divide-airbnb-border">
            <Counter
              title="Adults"
              subtitle="Ages 13 or above"
              value={guests.adults}
              minValue={1}
              onChange={(val) => setGuests({ ...guests, adults: val })}
            />
            <Counter
              title="Children"
              subtitle="Ages 2–12"
              value={guests.children}
              minValue={0}
              onChange={(val) => setGuests({ ...guests, children: val })}
            />
            <Counter
              title="Infants"
              subtitle="Under 2"
              value={guests.infants}
              minValue={0}
              onChange={(val) => setGuests({ ...guests, infants: val })}
            />
            <Counter
              title="Pets"
              subtitle="Bringing a service animal?"
              value={guests.pets}
              minValue={0}
              onChange={(val) => setGuests({ ...guests, pets: val })}
            />
          </div>

          <div className="mt-4 pt-3 border-t border-airbnb-border flex justify-end">
            <button
              type="button"
              onClick={() => setActiveTab(null)}
              className="py-2 px-5 bg-airbnb-dark text-white text-xs font-semibold rounded-lg hover:bg-black transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
