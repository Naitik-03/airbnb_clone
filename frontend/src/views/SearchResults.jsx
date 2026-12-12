import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { IoFilter, IoMap, IoListOutline } from 'react-icons/io5';
import { searchService } from '../services/search.service';
import SearchResultCard from '../components/search/SearchResultCard';
import SortDropdown from '../components/search/SortDropdown';
import SearchFiltersModal from '../components/search/SearchFiltersModal';
import MapView from '../components/search/MapView';

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [mapPins, setMapPins] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [hoveredPropertyId, setHoveredPropertyId] = useState(null);
  const [showMobileMap, setShowMobileMap] = useState(false);

  // Extract query parameters
  const location = searchParams.get('location') || '';
  const checkIn = searchParams.get('checkIn') || '';
  const checkOut = searchParams.get('checkOut') || '';
  const guests = searchParams.get('guests') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const propertyType = searchParams.get('propertyType') || '';
  const placeType = searchParams.get('placeType') || '';
  const bedrooms = searchParams.get('bedrooms') || '';
  const beds = searchParams.get('beds') || '';
  const bathrooms = searchParams.get('bathrooms') || '';
  const amenityIds = searchParams.get('amenities') || '';
  const sortBy = searchParams.get('sortBy') || 'relevance';
  const page = parseInt(searchParams.get('page') || '1', 10);

  // Count active filters (excluding location, dates, guests)
  const activeFilterCount = [
    placeType,
    minPrice,
    maxPrice,
    propertyType,
    bedrooms,
    beds,
    bathrooms,
    amenityIds
  ].filter(Boolean).length;

  useEffect(() => {
    let isMounted = true;
    const fetchResults = async () => {
      setLoading(true);
      try {
        const query = Object.fromEntries(searchParams.entries());
        const [searchRes, mapRes] = await Promise.all([
          searchService.searchProperties(query),
          searchService.searchMap(query)
        ]);

        if (isMounted) {
          if (searchRes?.success && searchRes?.data) {
            setProperties(searchRes.data.properties || []);
            setPagination(searchRes.data.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 });
          }
          setMapPins(mapRes || []);
        }
      } catch (err) {
        console.error('Failed to load search results:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchResults();
    return () => {
      isMounted = false;
    };
  }, [searchParams]);

  const updateParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value !== undefined && value !== null && value !== '') {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handleApplyFilters = (newFilters) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(newFilters).forEach(([k, v]) => {
      const paramKey = k === 'amenityIds' ? 'amenities' : k;
      if (v !== undefined && v !== null && v !== '') {
        newParams.set(paramKey, v);
      } else {
        newParams.delete(paramKey);
      }
    });
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handlePageChange = (newPage) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', String(newPage));
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Top Filter and Controls Bar */}
      <div className="border-b border-gray-200 sticky top-20 z-20 bg-white/95 backdrop-blur-md px-4 sm:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {/* Filter Modal Button */}
            <button
              type="button"
              onClick={() => setIsFilterModalOpen(true)}
              className={`inline-flex items-center gap-2 px-4 py-2 border rounded-full text-xs font-semibold transition-all shadow-sm ${
                activeFilterCount > 0
                  ? 'border-black bg-gray-50 ring-1 ring-black text-black'
                  : 'border-gray-300 text-gray-700 hover:border-black'
              }`}
            >
              <IoFilter className="w-4 h-4" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-black text-white text-[10px] flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Quick Filter Pill: Price */}
            <button
              type="button"
              onClick={() => setIsFilterModalOpen(true)}
              className={`px-4 py-2 border rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-sm ${
                minPrice || maxPrice
                  ? 'border-black bg-gray-50 text-black'
                  : 'border-gray-300 text-gray-700 hover:border-black'
              }`}
            >
              {minPrice || maxPrice ? `₹${minPrice || 500} - ₹${maxPrice || '50,000+'}` : 'Price'}
            </button>

            {/* Quick Filter Pill: Type of place */}
            <button
              type="button"
              onClick={() => setIsFilterModalOpen(true)}
              className={`px-4 py-2 border rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-sm ${
                placeType
                  ? 'border-black bg-gray-50 text-black'
                  : 'border-gray-300 text-gray-700 hover:border-black'
              }`}
            >
              {placeType ? placeType.replace('_', ' ') : 'Type of place'}
            </button>

            {/* Quick Filter Pill: Bedrooms */}
            <button
              type="button"
              onClick={() => setIsFilterModalOpen(true)}
              className={`px-4 py-2 border rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-sm ${
                bedrooms
                  ? 'border-black bg-gray-50 text-black'
                  : 'border-gray-300 text-gray-700 hover:border-black'
              }`}
            >
              {bedrooms ? `${bedrooms}+ bedrooms` : 'Bedrooms'}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <SortDropdown value={sortBy} onChange={(val) => updateParam('sortBy', val)} />
          </div>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
        {/* Results title summary */}
        <div className="mb-4">
          <p className="text-xs text-gray-500 font-medium">
            Over {pagination.total} places {location ? `in ${location}` : 'in India'}
          </p>
          <h1 className="text-xl font-bold text-gray-900 mt-1">
            {location ? `Stays in ${location}` : 'Explore all places to stay'}
          </h1>
        </div>

        {/* Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Listings */}
          <div
            className={`lg:col-span-7 space-y-4 ${
              showMobileMap ? 'hidden lg:block' : 'block'
            }`}
          >
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-56 bg-gray-100 rounded-2xl animate-pulse flex flex-col md:flex-row gap-4 p-3"
                  />
                ))}
              </div>
            ) : properties.length === 0 ? (
              <div className="text-center py-16 px-4 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                <h3 className="text-lg font-bold text-gray-900 mb-2">No exact matches found</h3>
                <p className="text-sm text-gray-500 max-w-md mx-auto mb-6">
                  Try changing your dates, adjusting your filters, or searching for a different location.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/search');
                  }}
                  className="bg-black hover:bg-gray-800 text-white font-semibold text-xs px-6 py-2.5 rounded-xl transition-all"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {properties.map((property) => (
                    <SearchResultCard
                      key={property.id}
                      property={property}
                      isHovered={hoveredPropertyId === property.id}
                      onHover={(id) => setHoveredPropertyId(id)}
                      onLeave={() => setHoveredPropertyId(null)}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="pt-8 pb-4 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => handlePageChange(page - 1)}
                      className="px-4 py-2 border border-gray-300 rounded-full text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:border-black transition-colors"
                    >
                      Previous
                    </button>
                    <span className="text-xs text-gray-600 px-3">
                      Page {page} of {pagination.totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= pagination.totalPages}
                      onClick={() => handlePageChange(page + 1)}
                      className="px-4 py-2 border border-gray-300 rounded-full text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:border-black transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Right Panel: Sticky Map View */}
          <div
            className={`lg:col-span-5 sticky top-36 h-[calc(100vh-160px)] rounded-2xl overflow-hidden shadow-sm border border-gray-200 ${
              showMobileMap ? 'block fixed inset-0 top-36 z-30 lg:relative lg:inset-auto' : 'hidden lg:block'
            }`}
          >
            <MapView
              properties={mapPins.length > 0 ? mapPins : properties}
              hoveredPropertyId={hoveredPropertyId}
              onSelectProperty={(id) => setHoveredPropertyId(id)}
            />
          </div>
        </div>
      </div>

      {/* Mobile Floating Map/List Pill */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 lg:hidden">
        <button
          type="button"
          onClick={() => setShowMobileMap(!showMobileMap)}
          className="flex items-center gap-2 bg-black hover:bg-gray-800 text-white font-semibold text-xs px-5 py-3 rounded-full shadow-2xl transition-transform active:scale-95"
        >
          {showMobileMap ? (
            <>
              <IoListOutline className="w-4 h-4" />
              <span>Show list</span>
            </>
          ) : (
            <>
              <IoMap className="w-4 h-4" />
              <span>Show map</span>
            </>
          )}
        </button>
      </div>

      {/* Filter Modal */}
      <SearchFiltersModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filters={{
          placeType,
          minPrice: minPrice ? Number(minPrice) : 500,
          maxPrice: maxPrice ? Number(maxPrice) : 50000,
          bedrooms,
          beds,
          bathrooms,
          propertyType,
          amenityIds
        }}
        onApply={handleApplyFilters}
        totalResultsCount={pagination.total}
      />
    </div>
  );
}
