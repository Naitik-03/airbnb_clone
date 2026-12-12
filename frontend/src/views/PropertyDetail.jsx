import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  IoStar,
  IoShareOutline,
  IoHeartOutline,
  IoHeart,
  IoRibbonOutline,
  IoKeyOutline,
  IoSparklesOutline,
  IoBedOutline
} from 'react-icons/io5';
import toast from 'react-hot-toast';
import { propertyService } from '../services/property.service';
import { useWishlist } from '../contexts/WishlistContext';
import ImageGallery from '../components/property/ImageGallery';
import BookingWidget from '../components/property/BookingWidget';
import AmenityList from '../components/property/AmenityList';
import ReviewSection from '../components/property/ReviewSection';
import LocationMap from '../components/property/LocationMap';
import HostCard from '../components/property/HostCard';
import HouseRules from '../components/property/HouseRules';
import CancellationPolicy from '../components/property/CancellationPolicy';
import SkeletonDetail from '../components/common/SkeletonDetail';

export default function PropertyDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { isSaved, openWishlistModal } = useWishlist();
  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  // Extract initial dates from query if available from search
  const initialCheckIn = searchParams.get('checkIn');
  const initialCheckOut = searchParams.get('checkOut');
  const initialGuests = parseInt(searchParams.get('guests') || '1', 10);

  const loadDetails = useCallback(async () => {
    try {
      const [propData, reviewsData] = await Promise.all([
        propertyService.getFullDetail(id),
        propertyService.getReviews(id)
      ]);
      setProperty(propData);
      setReviews(reviewsData || []);
    } catch (err) {
      console.error('Failed to load property details:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    loadDetails();
  }, [loadDetails]);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  const handleWishlist = () => {
    openWishlistModal(id);
  };

  if (loading) {
    return <SkeletonDetail />;
  }

  if (!property) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Listing not found</h2>
        <p className="text-gray-500 mb-6">The property you are looking for may have been removed or is unavailable.</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="bg-black text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-gray-800"
        >
          Return to home
        </button>
      </div>
    );
  }

  const hostName = `${property.host_first_name || 'Host'} ${property.host_last_name || ''}`.trim();
  const hostInitials = (property.host_first_name?.[0] || 'H').toUpperCase();
  const rating = property.avg_rating ? parseFloat(property.avg_rating).toFixed(2) : null;
  const isGuestFavourite = parseFloat(property.avg_rating || 0) >= 4.9 && (property.total_reviews || 0) >= 10;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
        {/* Title & Actions Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              {property.title}
            </h1>
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-700 mt-1 flex-wrap">
              {rating && (
                <div className="flex items-center gap-1 font-semibold text-gray-900">
                  <IoStar className="w-4 h-4 text-black fill-black" />
                  <span>{rating}</span>
                  <span className="text-gray-400 font-normal">·</span>
                  <a href="#reviews" className="underline font-semibold text-gray-900 hover:text-black">
                    {property.total_reviews} reviews
                  </a>
                </div>
              )}
              {isGuestFavourite && (
                <>
                  <span className="text-gray-300">·</span>
                  <span className="bg-gray-100 text-gray-900 text-xs px-2 py-0.5 rounded-full font-bold">
                    Guest favourite
                  </span>
                </>
              )}
              {property.host_is_superhost ? (
                <>
                  <span className="text-gray-300">·</span>
                  <span className="flex items-center gap-1 text-gray-700 font-medium">
                    <IoRibbonOutline className="w-4 h-4 text-primary" />
                    <span>Superhost</span>
                  </span>
                </>
              ) : null}
              <span className="text-gray-300">·</span>
              <span className="underline font-medium text-gray-700">
                {property.city}, {property.state}, {property.country || 'India'}
              </span>
            </div>
          </div>

          {/* Share / Save buttons */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors text-xs sm:text-sm font-semibold underline text-gray-800"
            >
              <IoShareOutline className="w-4 h-4" />
              <span>Share</span>
            </button>
            <button
              type="button"
              onClick={handleWishlist}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors text-xs sm:text-sm font-semibold underline text-gray-800"
            >
              {isSaved(property.id) ? (
                <IoHeart className="w-4 h-4 text-primary fill-primary" />
              ) : (
                <IoHeartOutline className="w-4 h-4" />
              )}
              <span>{isSaved(property.id) ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>

        {/* 5-Photo Hero Gallery */}
        <ImageGallery images={property.images} title={property.title} />

        {/* 2-Column Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-8">
          {/* Left Column (8 cols): Property Information */}
          <div className="lg:col-span-8 space-y-8">
            {/* Host summary & room counts */}
            <div className="flex items-center justify-between pb-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 capitalize">
                  {property.place_type?.replace('_', ' ')} in {property.city}, hosted by {property.host_first_name}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {property.max_guests} guests · {property.bedrooms} {property.bedrooms === 1 ? 'bedroom' : 'bedrooms'} · {property.beds} {property.beds === 1 ? 'bed' : 'beds'} · {property.bathrooms} {property.bathrooms === 1 ? 'bath' : 'baths'}
                </p>
              </div>

              {property.host_avatar_url ? (
                <img
                  src={property.host_avatar_url}
                  alt={hostName}
                  className="w-14 h-14 rounded-full object-cover border border-gray-200"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-primary/10 text-primary font-bold text-lg flex items-center justify-center border border-primary/20">
                  {hostInitials}
                </div>
              )}
            </div>

            {/* Airbnb Highlights badges */}
            <div className="space-y-4 pb-6 border-b border-gray-200">
              {property.host_is_superhost && (
                <div className="flex items-start gap-4">
                  <IoRibbonOutline className="w-6 h-6 text-gray-800 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm text-gray-900">{property.host_first_name} is a Superhost</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Superhosts are experienced, highly rated hosts who are committed to providing great stays for guests.</p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-4">
                <IoKeyOutline className="w-6 h-6 text-gray-800 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-sm text-gray-900">Great check-in experience</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Recent guests gave the check-in process a 5-star rating.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <IoSparklesOutline className="w-6 h-6 text-gray-800 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-sm text-gray-900">Dedicated workspace & pool</h3>
                  <p className="text-xs text-gray-500 mt-0.5">A private space with fast wifi that is well-suited for relaxing and working.</p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="pb-6 border-b border-gray-200 space-y-3">
              <h2 className="text-xl font-bold text-gray-900">About this place</h2>
              <p className={`text-sm text-gray-700 leading-relaxed ${isDescExpanded ? '' : 'line-clamp-4'}`}>
                {property.description}
              </p>
              {property.description?.length > 250 && (
                <button
                  type="button"
                  onClick={() => setIsDescExpanded(!isDescExpanded)}
                  className="font-semibold text-sm underline text-black hover:opacity-75"
                >
                  {isDescExpanded ? 'Show less' : 'Show more >'}
                </button>
              )}
            </div>

            {/* Where you'll sleep */}
            <div className="pb-6 border-b border-gray-200 space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Where you'll sleep</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {Array.from({ length: property.bedrooms || 1 }).map((_, idx) => (
                  <div key={idx} className="p-5 border border-gray-200 rounded-2xl space-y-2">
                    <IoBedOutline className="w-6 h-6 text-gray-700" />
                    <h3 className="text-sm font-semibold text-gray-900">Bedroom {idx + 1}</h3>
                    <p className="text-xs text-gray-500">1 double bed / queen bed</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Amenities Section */}
            <AmenityList amenities={property.amenities} />

            {/* Reviews Section */}
            <div id="reviews">
              <ReviewSection
                propertyId={property.id}
                propertyTitle={property.title}
                reviews={reviews}
                avgRating={property.avg_rating}
                totalReviews={property.total_reviews}
                onReviewAdded={loadDetails}
              />
            </div>

            {/* Location Map Section */}
            <LocationMap property={property} />

            {/* Host Section */}
            <HostCard property={property} />

            {/* House Rules & Policies */}
            <HouseRules property={property} houseRules={property.house_rules} />
            <CancellationPolicy policy={property.cancellation_policy} />
          </div>

          {/* Right Column (4 cols): Sticky Booking Widget */}
          <div id="booking-widget" className="lg:col-span-4 scroll-mt-24">
            <div className="sticky top-28">
              <BookingWidget
                property={property}
                initialCheckIn={initialCheckIn}
                initialCheckOut={initialCheckOut}
                initialGuests={initialGuests}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Booking Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 px-5 py-3 flex items-center justify-between shadow-2xl pb-safe">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-base font-extrabold text-gray-900">
              ₹{Number(property.price_per_night || 0).toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-gray-500 font-normal">night</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-gray-600 mt-0.5">
            <IoStar className="w-3 h-3 text-amber-500 fill-amber-400" />
            <span className="font-bold">{Number(property.avg_rating || 0).toFixed(1)}</span>
            <span>({property.total_reviews || 0})</span>
          </div>
        </div>

        <button
          onClick={() => {
            const widget = document.getElementById('booking-widget');
            if (widget) {
              widget.scrollIntoView({ behavior: 'smooth' });
            } else {
              navigate(`/booking/confirm?propertyId=${property.id}`);
            }
          }}
          className="bg-primary hover:bg-primary-dark text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-md transition-all active:scale-95"
        >
          Reserve
        </button>
      </div>
    </div>
  );
}
