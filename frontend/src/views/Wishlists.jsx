import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoAdd, IoClose, IoHeartOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';
import { wishlistService } from '../services/wishlist.service';
import WishlistCard from '../components/wishlist/WishlistCard';
import { useAuth } from '../contexts/AuthContext';
import { useWishlist } from '../contexts/WishlistContext';

export default function Wishlists() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { refreshWishlists } = useWishlist();

  const [wishlists, setWishlists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchWishlists = async () => {
    try {
      setLoading(true);
      const data = await wishlistService.getMyWishlists();
      setWishlists(data || []);
    } catch (err) {
      console.error('Failed to load wishlists:', err);
      toast.error('Failed to load wishlists');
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
      fetchWishlists();
    }
  }, [user, authLoading, navigate]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setCreating(true);
    try {
      await wishlistService.createWishlist(newTitle.trim(), null, 'private');
      toast.success('Wishlist created!');
      setNewTitle('');
      setIsCreateModalOpen(false);
      fetchWishlists();
      refreshWishlists();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to create wishlist');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (wishlist) => {
    if (!window.confirm(`Are you sure you want to delete "${wishlist.name}"?`)) {
      return;
    }

    try {
      await wishlistService.deleteWishlist(wishlist.id);
      toast.success('Wishlist deleted');
      setWishlists((prev) => prev.filter((w) => w.id !== wishlist.id));
      refreshWishlists();
    } catch (err) {
      toast.error('Failed to delete wishlist');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 min-h-[60vh]">
        <div className="h-8 bg-gray-200 rounded w-48 mb-8 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-square bg-gray-100 rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 min-h-[70vh]">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Wishlists</h1>
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 border border-gray-900 text-gray-900 hover:bg-gray-50 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95"
        >
          <IoAdd className="w-5 h-5" />
          <span>Create wishlist</span>
        </button>
      </div>

      {/* Grid or Empty */}
      {wishlists.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
          {wishlists.map((w) => (
            <WishlistCard key={w.id} wishlist={w} onDelete={handleDelete} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <IoHeartOutline className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Create your first wishlist</h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            As you search, tap the heart icon to save your favorite stays and experiences to a wishlist.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="bg-black text-white hover:bg-gray-800 px-6 py-3 rounded-xl text-sm font-semibold transition-all active:scale-95"
            >
              Start exploring
            </button>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 overflow-hidden animate-scaleUp space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Name this wishlist</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-full hover:bg-gray-100 text-gray-600"
              >
                <IoClose className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  maxLength={50}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Summer in Goa"
                  autoFocus
                  className="w-full px-4 py-3 border border-gray-300 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                />
                <div className="flex justify-between items-center text-xs text-gray-400 mt-1.5 px-1">
                  <span>50 characters max</span>
                  <span>{newTitle.length}/50</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1 py-3 border border-gray-300 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTitle.trim() || creating}
                  className="flex-1 py-3 bg-black hover:bg-gray-800 text-white rounded-xl text-sm font-semibold disabled:opacity-50 transition-colors"
                >
                  {creating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
