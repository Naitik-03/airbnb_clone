import React, { useState, useEffect } from 'react';
import { IoClose } from 'react-icons/io5';
import PriceRangeSlider from './PriceRangeSlider';

const PLACE_TYPES = [
  { id: '', label: 'Any type', desc: 'Search any kind of room or property' },
  { id: 'entire_place', label: 'Entire place', desc: 'A place all to yourself' },
  { id: 'private_room', label: 'Room', desc: 'Your own room, plus shared common spaces' },
  { id: 'shared_room', label: 'Shared room', desc: 'A sleeping space shared with others' }
];

const ROOM_OPTIONS = ['Any', '1', '2', '3', '4', '5', '6', '7', '8+'];

const PROPERTY_TYPES = [
  { id: 'house', label: 'House', icon: '🏠' },
  { id: 'flat', label: 'Flat', icon: '🏢' },
  { id: 'villa', label: 'Villa', icon: '🏰' },
  { id: 'cabin', label: 'Cabin', icon: '🪵' },
  { id: 'cottage', label: 'Cottage', icon: '🏡' },
  { id: 'farmhouse', label: 'Farmhouse', icon: '🚜' },
  { id: 'hotel', label: 'Hotel', icon: '🏨' },
  { id: 'treehouse', label: 'Treehouse', icon: '🌳' }
];

const POPULAR_AMENITIES = [
  { id: 1, name: 'Wifi' },
  { id: 2, name: 'Kitchen' },
  { id: 3, name: 'Air conditioning' },
  { id: 4, name: 'Washing machine' },
  { id: 5, name: 'Free parking on premises' },
  { id: 6, name: 'TV' },
  { id: 7, name: 'Dedicated workspace' },
  { id: 8, name: 'Pool' },
  { id: 9, name: 'Hot tub' },
  { id: 10, name: 'Patio or balcony' },
  { id: 11, name: 'BBQ grill' },
  { id: 12, name: 'Outdoor dining area' }
];

export default function SearchFiltersModal({
  isOpen,
  onClose,
  filters,
  onApply,
  totalResultsCount = 0
}) {
  const [localPlaceType, setLocalPlaceType] = useState(filters.placeType || '');
  const [minPrice, setMinPrice] = useState(filters.minPrice || 500);
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice || 50000);
  const [bedrooms, setBedrooms] = useState(filters.bedrooms || 'Any');
  const [beds, setBeds] = useState(filters.beds || 'Any');
  const [bathrooms, setBathrooms] = useState(filters.bathrooms || 'Any');
  const [propertyType, setPropertyType] = useState(filters.propertyType || '');
  const [selectedAmenities, setSelectedAmenities] = useState(
    filters.amenityIds ? filters.amenityIds.split(',').map(Number) : []
  );

  useEffect(() => {
    if (isOpen) {
      setLocalPlaceType(filters.placeType || '');
      setMinPrice(filters.minPrice || 500);
      setMaxPrice(filters.maxPrice || 50000);
      setBedrooms(filters.bedrooms ? String(filters.bedrooms) : 'Any');
      setBeds(filters.beds ? String(filters.beds) : 'Any');
      setBathrooms(filters.bathrooms ? String(filters.bathrooms) : 'Any');
      setPropertyType(filters.propertyType || '');
      setSelectedAmenities(
        filters.amenityIds ? filters.amenityIds.split(',').map(Number) : []
      );
    }
  }, [isOpen, filters]);

  if (!isOpen) return null;

  const toggleAmenity = (id) => {
    setSelectedAmenities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleClearAll = () => {
    setLocalPlaceType('');
    setMinPrice(500);
    setMaxPrice(50000);
    setBedrooms('Any');
    setBeds('Any');
    setBathrooms('Any');
    setPropertyType('');
    setSelectedAmenities([]);
  };

  const handleApply = () => {
    onApply({
      placeType: localPlaceType,
      minPrice: minPrice > 500 ? minPrice : undefined,
      maxPrice: maxPrice < 50000 ? maxPrice : undefined,
      bedrooms: bedrooms !== 'Any' ? parseInt(bedrooms, 10) : undefined,
      beds: beds !== 'Any' ? parseInt(beds, 10) : undefined,
      bathrooms: bathrooms !== 'Any' ? parseInt(bathrooms, 10) : undefined,
      propertyType: propertyType || undefined,
      amenityIds: selectedAmenities.length > 0 ? selectedAmenities.join(',') : undefined
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <button
            onClick={onClose}
            className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <IoClose className="w-5 h-5 text-gray-700" />
          </button>
          <h2 className="text-base font-semibold text-gray-900">Filters</h2>
          <div className="w-8" />
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8 divide-y divide-gray-200">
          {/* 1. Type of place */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Type of place</h3>
            <p className="text-sm text-gray-500">
              Search rooms, entire homes, or any type of accommodation
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PLACE_TYPES.map((pt) => {
                const isSelected = localPlaceType === pt.id;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setLocalPlaceType(pt.id)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-black bg-gray-50 ring-1 ring-black'
                        : 'border-gray-300 hover:border-gray-500'
                    }`}
                  >
                    <p className="font-semibold text-sm text-gray-900">{pt.label}</p>
                    <p className="text-xs text-gray-500 mt-1">{pt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Price range */}
          <div className="pt-8 space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Price range</h3>
            <p className="text-sm text-gray-500">
              Nightly prices before taxes and additional fees
            </p>
            <PriceRangeSlider
              min={500}
              max={50000}
              minValue={minPrice}
              maxValue={maxPrice}
              onChange={(newMin, newMax) => {
                setMinPrice(newMin);
                setMaxPrice(newMax);
              }}
            />
          </div>

          {/* 3. Rooms and beds */}
          <div className="pt-8 space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Rooms and beds</h3>

            {/* Bedrooms */}
            <div>
              <p className="text-sm font-medium text-gray-800 mb-2">Bedrooms</p>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {ROOM_OPTIONS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setBedrooms(val)}
                    className={`px-5 py-2 rounded-full border text-xs font-semibold whitespace-nowrap transition-all ${
                      bedrooms === val
                        ? 'bg-black text-white border-black'
                        : 'border-gray-300 text-gray-800 hover:border-black'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Beds */}
            <div>
              <p className="text-sm font-medium text-gray-800 mb-2">Beds</p>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {ROOM_OPTIONS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setBeds(val)}
                    className={`px-5 py-2 rounded-full border text-xs font-semibold whitespace-nowrap transition-all ${
                      beds === val
                        ? 'bg-black text-white border-black'
                        : 'border-gray-300 text-gray-800 hover:border-black'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Bathrooms */}
            <div>
              <p className="text-sm font-medium text-gray-800 mb-2">Bathrooms</p>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {ROOM_OPTIONS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setBathrooms(val)}
                    className={`px-5 py-2 rounded-full border text-xs font-semibold whitespace-nowrap transition-all ${
                      bathrooms === val
                        ? 'bg-black text-white border-black'
                        : 'border-gray-300 text-gray-800 hover:border-black'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Property type */}
          <div className="pt-8 space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Property type</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {PROPERTY_TYPES.map((pt) => {
                const isSelected = propertyType === pt.id;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setPropertyType(isSelected ? '' : pt.id)}
                    className={`p-4 rounded-xl border flex flex-col gap-2 items-start transition-all ${
                      isSelected
                        ? 'border-black bg-gray-50 ring-1 ring-black'
                        : 'border-gray-300 hover:border-gray-500'
                    }`}
                  >
                    <span className="text-2xl">{pt.icon}</span>
                    <span className="font-semibold text-xs text-gray-900">{pt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Amenities */}
          <div className="pt-8 space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Amenities</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {POPULAR_AMENITIES.map((am) => {
                const isChecked = selectedAmenities.includes(am.id);
                return (
                  <label
                    key={am.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleAmenity(am.id)}
                      className="w-5 h-5 rounded border-gray-300 text-black focus:ring-black"
                    />
                    <span className="text-sm text-gray-800">{am.name}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-white">
          <button
            type="button"
            onClick={handleClearAll}
            className="text-sm font-semibold underline text-gray-800 hover:text-black py-2 px-3 rounded-lg hover:bg-gray-100"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="bg-black hover:bg-gray-800 text-white font-semibold text-sm px-6 py-3 rounded-lg transition-colors shadow-sm"
          >
            Show {totalResultsCount > 0 ? `${totalResultsCount} ` : ''}places
          </button>
        </div>
      </div>
    </div>
  );
}
