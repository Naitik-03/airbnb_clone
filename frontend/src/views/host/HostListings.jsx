import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  IoStar,
  IoCalendarOutline,
  IoCreateOutline,
  IoEyeOutline,
  IoAddOutline,
  IoPowerOutline
} from 'react-icons/io5';
import toast from 'react-hot-toast';
import { hostService } from '../../services/host.service';
import { useAuth } from '../../contexts/AuthContext';
import HostNav from '../../components/host/HostNav';

export default function HostListings() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const data = await hostService.getMyListings();
      setListings(data || []);
    } catch (err) {
      console.error('Failed to load listings:', err);
      toast.error('Failed to load your listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
      return;
    }
    if (user) {
      fetchListings();
    }
  }, [user, authLoading, navigate]);

  const handleToggleStatus = async (property) => {
    const newStatus = property.is_active === 0 ? true : false;
    setTogglingId(property.id);

    try {
      await hostService.toggleListingStatus(property.id, newStatus);
      toast.success(newStatus ? 'Listing is now Active' : 'Listing is now Snoozed');
      setListings((prev) =>
        prev.map((item) =>
          item.id === property.id ? { ...item, is_active: newStatus ? 1 : 0 } : item
        )
      );
    } catch (err) {
      toast.error('Failed to change listing status');
    } finally {
      setTogglingId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50/40">
        <div className="h-14 bg-white border-b border-gray-200" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="h-8 bg-gray-200 rounded w-48 animate-pulse" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 bg-white rounded-2xl border border-gray-200 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/40">
      <HostNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Your listings
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {listings.length} {listings.length === 1 ? 'property' : 'properties'} listed
            </p>
          </div>

          <Link
            to="/become-a-host"
            className="flex items-center gap-1.5 self-start sm:self-auto bg-black hover:bg-gray-800 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all active:scale-95 shadow-xs"
          >
            <IoAddOutline className="w-4 h-4" />
            <span>Create new listing</span>
          </Link>
        </div>

        {/* Listings List */}
        {listings.length > 0 ? (
          <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-xs divide-y divide-gray-100">
            {listings.map((item) => {
              const coverImg =
                item.images?.[0]?.image_url ||
                item.cover_image ||
                'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80';
              const isActive = item.is_active !== 0;
              const formattedPrice = Number(item.price_per_night || 0).toLocaleString('en-IN');
              const rating = item.avg_rating ? parseFloat(item.avg_rating).toFixed(2) : '5.0';

              return (
                <div
                  key={item.id}
                  className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 hover:bg-gray-50/50 transition-colors"
                >
                  {/* Left: Image & Info */}
                  <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
                    <img
                      src={coverImg}
                      alt={item.title}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover flex-shrink-0 border border-gray-100 shadow-xs"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-gray-100 text-gray-600 border-gray-200'
                          }`}
                        >
                          {isActive ? 'Active' : 'Snoozed'}
                        </span>
                        <span className="text-xs text-gray-400 capitalize">
                          {item.property_type?.replace('_', ' ') || 'House'}
                        </span>
                      </div>

                      <h3 className="font-bold text-base text-gray-900 truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {item.city}, {item.state} · ₹{formattedPrice} night
                      </p>

                      <div className="flex items-center gap-2 text-xs text-gray-600 mt-2 font-medium">
                        <div className="flex items-center gap-1 text-black font-semibold">
                          <IoStar className="w-3.5 h-3.5 fill-black" />
                          <span>{rating}</span>
                        </div>
                        <span className="text-gray-300">·</span>
                        <span>{item.total_reviews || 0} reviews</span>
                        <span className="text-gray-300">·</span>
                        <span>{item.total_bookings || 0} bookings</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 flex-wrap self-end md:self-auto pt-3 md:pt-0 border-t md:border-t-0 border-gray-100 w-full md:w-auto justify-end">
                    <button
                      type="button"
                      disabled={togglingId === item.id}
                      onClick={() => handleToggleStatus(item)}
                      title={isActive ? 'Snooze listing' : 'Activate listing'}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        isActive
                          ? 'border-gray-200 text-gray-700 hover:bg-gray-100'
                          : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      <IoPowerOutline className="w-4 h-4" />
                      <span>{isActive ? 'Snooze' : 'Activate'}</span>
                    </button>

                    <Link
                      to={`/host/calendar?propertyId=${item.id}`}
                      className="flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold border border-gray-200 text-gray-700 hover:bg-gray-100 hover:border-black transition-colors"
                    >
                      <IoCalendarOutline className="w-4 h-4" />
                      <span>Calendar</span>
                    </Link>

                    <Link
                      to={`/host/listings/${item.id}/edit`}
                      className="flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold border border-gray-200 text-gray-700 hover:bg-gray-100 hover:border-black transition-colors"
                    >
                      <IoCreateOutline className="w-4 h-4" />
                      <span>Edit</span>
                    </Link>

                    <Link
                      to={`/properties/${item.id}`}
                      target="_blank"
                      className="flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-900 transition-colors"
                    >
                      <IoEyeOutline className="w-4 h-4" />
                      <span>Preview</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 max-w-md mx-auto space-y-4">
            <h2 className="text-xl font-bold text-gray-900">You haven&apos;t created any listings yet</h2>
            <p className="text-sm text-gray-500">
              Start earning by welcoming guests to your home or unique property.
            </p>
            <div className="pt-2">
              <Link
                to="/become-a-host"
                className="inline-block bg-black hover:bg-gray-800 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all active:scale-95 shadow-md"
              >
                Become a Host
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
