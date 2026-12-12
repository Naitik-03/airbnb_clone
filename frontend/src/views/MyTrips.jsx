import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoClose, IoAlertCircleOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';
import { bookingService } from '../services/booking.service';
import TripCard from '../components/booking/TripCard';
import { useAuth } from '../contexts/AuthContext';

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'all', label: 'All' }
];

export default function MyTrips() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('upcoming');
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cancellation modal state
  const [cancelModalTrip, setCancelModalTrip] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const fetchTrips = async (filter) => {
    setLoading(true);
    try {
      const data = await bookingService.getMyTrips(filter);
      setTrips(data || []);
    } catch (err) {
      console.error('Failed to load trips:', err);
      toast.error('Unable to load your trips.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips(activeTab);
  }, [activeTab]);

  const handleConfirmCancel = async () => {
    if (!cancelModalTrip) return;
    setCancelling(true);
    try {
      const res = await bookingService.cancelBooking(
        cancelModalTrip.id,
        cancelReason || 'Cancelled by guest'
      );
      if (res?.success) {
        toast.success('Reservation cancelled. Blocked dates have been released.');
        setCancelModalTrip(null);
        setCancelReason('');
        fetchTrips(activeTab);
      } else {
        throw new Error(res?.message || 'Cancellation failed');
      }
    } catch (err) {
      console.error('Cancellation error:', err);
      toast.error(err.response?.data?.message || err.message || 'Failed to cancel reservation');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="min-h-screen bg-white py-8 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Trips</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your reservations and view trip details</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex border-b border-gray-200 gap-6">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-sm font-semibold transition-all relative ${
                  isActive ? 'text-black' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-black rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : trips.length === 0 ? (
          <div className="text-center py-16 px-4 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-2">No {activeTab} trips found</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">
              When you're ready to plan your next journey, we're here to help you find the perfect stay.
            </p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-6 py-2.5 bg-primary hover:bg-[#E00B41] text-white font-semibold text-xs rounded-xl transition-all shadow-sm"
            >
              Start exploring
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {trips.map((trip) => (
              <TripCard
                key={trip.id}
                trip={trip}
                onCancelClick={(t) => setCancelModalTrip(t)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Cancellation Confirmation Modal */}
      {cancelModalTrip && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <div className="flex items-center gap-2 text-red-600 font-bold text-base">
                <IoAlertCircleOutline className="w-5 h-5" />
                <span>Cancel Reservation</span>
              </div>
              <button
                type="button"
                onClick={() => setCancelModalTrip(null)}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <IoClose className="w-5 h-5 text-gray-700" />
              </button>
            </div>

            <div className="space-y-2 text-sm text-gray-700">
              <p>
                Are you sure you want to cancel your stay at{' '}
                <strong className="text-gray-900">{cancelModalTrip.property_title}</strong>?
              </p>
              <p className="text-xs text-gray-500">
                Confirmation code: <strong className="text-gray-900">{cancelModalTrip.booking_code}</strong>
              </p>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-gray-700">
                Reason for cancellation (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Let the host know why you need to cancel..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full text-xs border border-gray-300 rounded-xl p-3 focus:ring-1 focus:ring-black focus:border-black"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setCancelModalTrip(null)}
                className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold hover:border-black"
              >
                Keep reservation
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-sm"
              >
                {cancelling ? 'Cancelling...' : 'Confirm cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
