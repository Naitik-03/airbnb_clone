import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { IoArrowBack, IoTrashOutline, IoStar, IoHeart } from 'react-icons/io5';
import toast from 'react-hot-toast';
import { wishlistService } from '../services/wishlist.service';
import { useAuth } from '../contexts/AuthContext';
import { useWishlist } from '../contexts/WishlistContext';

export default function WishlistDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { refreshWishlists } = useWishlist();

  const [wishlist, setWishlist] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const data = await wishlistService.getWishlist(id);
      setWishlist(data);
    } catch (err) {
      console.error('Failed to load wishlist:', err);
      toast.error('Wishlist not found');
      navigate('/wishlists');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
      return;
    }
    if (user && id) {
      fetchDetail();
    }
  }, [user, authLoading, id]);

  const handleRemoveItem = async (e, propertyId) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      await wishlistService.removeItem(id, propertyId);
      toast.success('Removed from wishlist');
      setWishlist((prev) => ({
        ...prev,
        properties: prev.properties.filter((p) => p.id !== propertyId),
        items_count: Math.max(0, (prev.items_count || 1) - 1)
      }));
      refreshWishlists();
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  const handleDeleteWishlist = async () => {
    if (!window.confirm(`Delete "${wishlist.name}"? This cannot be undone.`)) {
      return;
    }

    try {
      await wishlistService.deleteWishlist(id);
      toast.success('Wishlist deleted');
      refreshWishlists();
      navigate('/wishlists');
    } catch (err) {
      toast.error('Failed to delete wishlist');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 min-h-[60vh] space-y-6">
        <div className="h-6 bg-gray-200 rounded w-24 animate-pulse" />
        <div className="h-10 bg-gray-200 rounded w-64 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-square bg-gray-100 rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!wishlist) return null;

  const properties = wishlist.properties || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 min-h-[70vh]">
      {/* Top Navigation */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate('/wishlists')}
          className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-black transition-colors"
        >
          <IoArrowBack className="w-5 h-5" />
          <span>Wishlists</span>
        </button>

        <button
          type="button"
          onClick={handleDeleteWishlist}
          title="Delete wishlist"
          className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-red-600 transition-colors p-2 rounded-lg hover:bg-gray-100"
        >
          <IoTrashOutline className="w-4 h-4" />
          <span>Delete wishlist</span>
        </button>
      </div>

      {/* Header Info */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
          {wishlist.name}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {properties.length} {properties.length === 1 ? 'stay' : 'stays'} saved
        </p>
      </div>

      {/* Grid of Saved Properties */}
      {properties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
          {properties.map((p) => {
            const formattedPrice = Number(p.price_per_night || 0).toLocaleString('en-IN');
            const rating = p.avg_rating ? parseFloat(p.avg_rating).toFixed(2) : null;
            const locationStr = [p.city, p.state].filter(Boolean).join(', ');

            return (
              <Link
                key={p.id}
                to={`/properties/${p.id}`}
                className="group flex flex-col space-y-3 cursor-pointer"
              >
                {/* Image */}
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-gray-100 shadow-xs group-hover:shadow-md transition-shadow">
                  {p.cover_image ? (
                    <img
                      src={p.cover_image}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">
                      No photo
                    </div>
                  )}

                  {/* Remove Button (Heart with filled pink, click removes) */}
                  <button
                    type="button"
                    onClick={(e) => handleRemoveItem(e, p.id)}
                    title="Remove from wishlist"
                    className="absolute top-3 right-3 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-all active:scale-125 z-10"
                  >
                    <IoHeart className="w-5 h-5 text-primary fill-primary drop-shadow" />
                  </button>
                </div>

                {/* Details */}
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm text-gray-900 group-hover:text-black line-clamp-1">
                      {locationStr || p.title}
                    </h3>
                    {rating && (
                      <div className="flex items-center gap-1 text-xs font-semibold text-gray-900 flex-shrink-0">
                        <IoStar className="w-3.5 h-3.5 text-black fill-black" />
                        <span>{rating}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-1">{p.title}</p>
                  <p className="text-sm font-semibold text-gray-900 pt-0.5">
                    ₹{formattedPrice} <span className="font-normal text-xs text-gray-500">night</span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 max-w-md mx-auto space-y-4">
          <h2 className="text-lg font-bold text-gray-900">No stays saved yet</h2>
          <p className="text-sm text-gray-500">
            Browse stays and click the heart icon to add them to &ldquo;{wishlist.name}&rdquo;.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="bg-black text-white hover:bg-gray-800 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95"
            >
              Explore stays
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
