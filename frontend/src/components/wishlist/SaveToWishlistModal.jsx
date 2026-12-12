import React, { useState, useEffect } from 'react';
import { IoClose, IoAdd, IoHeart, IoHeartOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';
import { wishlistService } from '../../services/wishlist.service';

export default function SaveToWishlistModal({
  isOpen,
  onClose,
  propertyId,
  onWishlistUpdated
}) {
  const [wishlists, setWishlists] = useState([]);
  const [savedWishlistIds, setSavedWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newWishlistName, setNewWishlistName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !propertyId) return;

    let isMounted = true;
    const fetchData = async () => {
      setLoading(true);
      try {
        const [myWishlists, checkResult] = await Promise.all([
          wishlistService.getMyWishlists(),
          wishlistService.checkProperty(propertyId)
        ]);

        if (isMounted) {
          setWishlists(myWishlists || []);
          const activeIds = (checkResult?.wishlists || []).map((w) => w.wishlist_id || w.id);
          setSavedWishlistIds(activeIds);
        }
      } catch (err) {
        console.error('Failed to load wishlists:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();
    setIsCreating(false);
    setNewWishlistName('');

    return () => {
      isMounted = false;
    };
  }, [isOpen, propertyId]);

  if (!isOpen) return null;

  const handleToggle = async (wishlist) => {
    const isCurrentlySaved = savedWishlistIds.includes(wishlist.id);
    try {
      if (isCurrentlySaved) {
        await wishlistService.removeItem(wishlist.id, propertyId);
        setSavedWishlistIds((prev) => prev.filter((id) => id !== wishlist.id));
        toast.success(`Removed from ${wishlist.name}`);
      } else {
        await wishlistService.addItem(wishlist.id, propertyId);
        setSavedWishlistIds((prev) => [...prev, wishlist.id]);
        toast.success(`Saved to ${wishlist.name}`);
      }
      if (onWishlistUpdated) onWishlistUpdated();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Action failed');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newWishlistName.trim()) return;

    setSubmitting(true);
    try {
      const created = await wishlistService.createWishlist(
        newWishlistName.trim(),
        propertyId,
        'private'
      );
      toast.success(`Saved to new wishlist "${newWishlistName.trim()}"`);
      setWishlists((prev) => [created, ...prev]);
      setSavedWishlistIds((prev) => [...prev, created.id]);
      setIsCreating(false);
      setNewWishlistName('');
      if (onWishlistUpdated) onWishlistUpdated();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to create wishlist');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-700 -ml-2"
          >
            <IoClose className="w-5 h-5" />
          </button>
          <h2 className="text-base font-semibold text-gray-900">Add to wishlist</h2>
          <div className="w-9" />
        </div>

        {/* Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
          {loading ? (
            <div className="space-y-3 py-4">
              <div className="h-16 bg-gray-100 rounded-2xl animate-pulse" />
              <div className="h-16 bg-gray-100 rounded-2xl animate-pulse" />
            </div>
          ) : (
            <>
              {wishlists.length > 0 ? (
                <div className="space-y-2">
                  {wishlists.map((w) => {
                    const isSaved = savedWishlistIds.includes(w.id);
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => handleToggle(w)}
                        className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all ${
                          isSaved
                            ? 'border-primary/40 bg-primary/5 ring-1 ring-primary/20'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/70'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 overflow-hidden">
                          {w.cover_image ? (
                            <img
                              src={w.cover_image}
                              alt={w.name}
                              className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 flex-shrink-0">
                              <IoHeartOutline className="w-6 h-6" />
                            </div>
                          )}
                          <div className="truncate">
                            <p className="font-semibold text-sm text-gray-900 truncate">
                              {w.name}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {w.items_count || 0} {w.items_count === 1 ? 'stay' : 'stays'} saved
                            </p>
                          </div>
                        </div>

                        <div className="pl-3 flex-shrink-0">
                          {isSaved ? (
                            <IoHeart className="w-6 h-6 text-primary fill-primary" />
                          ) : (
                            <IoHeartOutline className="w-6 h-6 text-gray-400 hover:text-gray-600" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                !isCreating && (
                  <div className="text-center py-6 text-sm text-gray-500 space-y-1">
                    <p className="font-medium text-gray-800">No wishlists yet</p>
                    <p className="text-xs">Create your first wishlist below to save this listing.</p>
                  </div>
                )
              )}

              {/* Inline Create Form */}
              {isCreating ? (
                <form onSubmit={handleCreate} className="space-y-3 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      maxLength={50}
                      value={newWishlistName}
                      onChange={(e) => setNewWishlistName(e.target.value)}
                      placeholder="e.g. Summer in Goa"
                      autoFocus
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                    />
                    <div className="flex justify-between items-center text-xs text-gray-400 mt-1 px-1">
                      <span>50 characters max</span>
                      <span>{newWishlistName.length}/50</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreating(false);
                        setNewWishlistName('');
                      }}
                      className="flex-1 py-2.5 border border-gray-300 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!newWishlistName.trim() || submitting}
                      className="flex-1 py-2.5 bg-black hover:bg-gray-800 text-white rounded-xl text-sm font-semibold disabled:opacity-50 transition-colors"
                    >
                      {submitting ? 'Creating...' : 'Create'}
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsCreating(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 border border-dashed border-gray-300 hover:border-gray-400 hover:bg-gray-50 rounded-2xl text-sm font-semibold text-gray-800 transition-all"
                >
                  <IoAdd className="w-5 h-5" />
                  <span>Create new wishlist</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
