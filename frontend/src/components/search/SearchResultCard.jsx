import React from 'react';
import { useNavigate } from 'react-router-dom';
import { IoStar, IoHeartOutline, IoHeart } from 'react-icons/io5';
import ImageCarousel from '../common/ImageCarousel';
import { useWishlist } from '../../contexts/WishlistContext';

export default function SearchResultCard({ property, isHovered, onHover, onLeave }) {
  const navigate = useNavigate();
  const { isSaved, openWishlistModal } = useWishlist();
  const saved = isSaved(property.id);

  const images = property.images && property.images.length > 0
    ? property.images
    : property.image_urls
      ? property.image_urls.split('|||').filter(Boolean)
      : ['https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80'];

  const formattedPrice = Number(property.price_per_night || 0).toLocaleString('en-IN');
  const rating = property.avg_rating ? parseFloat(property.avg_rating).toFixed(2) : null;
  const isGuestFavourite = parseFloat(property.avg_rating || 0) >= 4.9 && (property.total_reviews || 0) >= 10;

  const handleCardClick = () => {
    navigate(`/properties/${property.id}`);
  };

  const handleHeartClick = (e) => {
    e.stopPropagation();
    openWishlistModal(property.id);
  };

  const propertyTypeLabel = property.property_type
    ? property.property_type.charAt(0).toUpperCase() + property.property_type.slice(1).replace('_', ' ')
    : 'Home';

  return (
    <div
      onClick={handleCardClick}
      onMouseEnter={() => onHover && onHover(property.id)}
      onMouseLeave={() => onLeave && onLeave()}
      className={`group cursor-pointer rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col md:flex-row gap-4 p-3 ${
        isHovered
          ? 'border-black shadow-lg ring-1 ring-black bg-gray-50/50'
          : 'border-gray-200 hover:border-gray-300 hover:shadow-md bg-white'
      }`}
    >
      {/* Photo carousel container */}
      <div className="relative w-full md:w-72 h-56 md:h-52 flex-shrink-0 rounded-xl overflow-hidden">
        <ImageCarousel images={images} alt={property.title} />

        {/* Heart wishlist button */}
        <button
          type="button"
          onClick={handleHeartClick}
          className="absolute top-3 right-3 z-20 p-2 rounded-full hover:scale-110 active:scale-95 transition-transform text-white drop-shadow-md"
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          {saved ? (
            <IoHeart className="w-6 h-6 text-primary fill-primary" />
          ) : (
            <IoHeartOutline className="w-6 h-6 hover:text-primary transition-colors" />
          )}
        </button>

        {/* Guest favourite pill */}
        {isGuestFavourite && (
          <div className="absolute top-3 left-3 z-20 bg-white/95 backdrop-blur-sm text-black text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
            <span>Guest favourite</span>
          </div>
        )}
      </div>

      {/* Info container */}
      <div className="flex-1 flex flex-col justify-between py-1">
        <div>
          {/* Subtitle / Type & Location */}
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span>
              {propertyTypeLabel} in {property.city}{property.state ? `, ${property.state}` : ''}
            </span>
            {rating && (
              <div className="flex items-center gap-1 text-xs font-semibold text-gray-900">
                <IoStar className="w-3.5 h-3.5 text-black fill-black" />
                <span>{rating}</span>
                <span className="text-gray-400 font-normal">({property.total_reviews || 0})</span>
              </div>
            )}
          </div>

          {/* Title */}
          <h3 className="text-base font-semibold text-gray-900 group-hover:text-primary transition-colors line-clamp-1 mb-2">
            {property.title}
          </h3>

          <div className="w-8 h-px bg-gray-200 my-2" />

          {/* Specs */}
          <p className="text-xs text-gray-500 line-clamp-1 mb-1">
            {property.max_guests} guests · {property.bedrooms} {property.bedrooms === 1 ? 'bedroom' : 'bedrooms'} · {property.beds} {property.beds === 1 ? 'bed' : 'beds'} · {property.bathrooms} {property.bathrooms === 1 ? 'bath' : 'baths'}
          </p>

          {/* Description snippet */}
          <p className="text-xs text-gray-400 line-clamp-2 mt-1">
            {property.description}
          </p>
        </div>

        {/* Pricing bottom bar */}
        <div className="flex items-end justify-between pt-3 border-t border-gray-100 mt-2">
          {property.host_is_superhost ? (
            <span className="text-[11px] font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
              Superhost
            </span>
          ) : <div />}

          <div className="text-right">
            <div className="flex items-baseline justify-end gap-1">
              <span className="text-base font-bold text-gray-900">₹{formattedPrice}</span>
              <span className="text-xs text-gray-600">night</span>
            </div>
            <p className="text-[11px] text-gray-400 underline">total before taxes</p>
          </div>
        </div>
      </div>
    </div>
  );
}
