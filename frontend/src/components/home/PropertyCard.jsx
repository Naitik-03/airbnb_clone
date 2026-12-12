import { Link } from 'react-router-dom';
import ImageCarousel from '../common/ImageCarousel';
import { FiHeart, FiStar } from 'react-icons/fi';
import { useWishlist } from '../../contexts/WishlistContext';

const PropertyCard = ({ property, showTotalBeforeTaxes = false }) => {
  const { isSaved, openWishlistModal } = useWishlist();
  const saved = isSaved(property.id);

  const handleFavoriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    openWishlistModal(property.id);
  };

  const isGuestFavourite = (property.avg_rating || 0) >= 4.9 && (property.total_reviews || 0) >= 10;
  const price = property.price_per_night || 0;
  const estimatedFiveNights = Math.round(price * 5 + (property.cleaning_fee || 0));

  return (
    <Link
      to={`/properties/${property.id}`}
      className="group flex flex-col rounded-2xl cursor-pointer select-none"
    >
      {/* Photo Carousel Container */}
      <div className="relative aspect-square w-full rounded-2xl overflow-hidden shadow-xs">
        <ImageCarousel images={property.images} alt={property.title} />

        {/* Wishlist Heart Button */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-3 right-3 p-2 rounded-full text-white/90 hover:text-white transition-transform active:scale-125 z-10 cursor-pointer"
        >
          <FiHeart
            size={24}
            className={`transition-colors drop-shadow-md ${
              saved
                ? 'fill-primary text-primary stroke-primary'
                : 'stroke-white stroke-[2.2]'
            }`}
          />
        </button>

        {/* Guest Favourite Badge */}
        {isGuestFavourite && (
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs text-airbnb-dark font-semibold text-xs px-2.5 py-1 rounded-full shadow-xs z-10">
            Guest favourite
          </div>
        )}
      </div>

      {/* Property Details */}
      <div className="mt-3 text-sm">
        <div className="flex justify-between items-start font-semibold text-airbnb-dark leading-snug">
          <span className="truncate pr-2">
            {property.city ? `${property.city}, ${property.state}` : property.title}
          </span>

          <div className="flex items-center gap-1 shrink-0 font-normal text-xs text-airbnb-dark">
            <FiStar className="fill-current text-airbnb-dark" size={12} />
            <span className="font-semibold">
              {property.avg_rating > 0 ? Number(property.avg_rating).toFixed(2) : 'New'}
            </span>
            {property.total_reviews > 0 && (
              <span className="text-airbnb-light">({property.total_reviews})</span>
            )}
          </div>
        </div>

        <p className="text-airbnb-light text-xs mt-0.5 capitalize truncate">
          {property.place_type === 'entire_place' ? 'Entire home' : property.property_type} · {property.max_guests} guests
        </p>

        <p className="text-airbnb-light text-xs mt-0.5">
          Available next week
        </p>

        {/* Pricing */}
        <div className="mt-1.5 text-airbnb-dark">
          {showTotalBeforeTaxes ? (
            <div>
              <span className="font-semibold">₹{estimatedFiveNights.toLocaleString('en-IN')}</span>{' '}
              <span className="text-airbnb-light font-normal text-xs underline">total before taxes (5 nights)</span>
            </div>
          ) : (
            <div>
              <span className="font-semibold">₹{price.toLocaleString('en-IN')}</span>{' '}
              <span className="text-airbnb-light font-normal text-xs">night</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;
