import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { hostService } from '../../services/host.service';
import { useAuth } from '../../contexts/AuthContext';
import HostNav from '../../components/host/HostNav';
import ReservationCard from '../../components/host/ReservationCard';

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'current', label: 'Current' },
  { id: 'past', label: 'Past' },
  { id: 'pending', label: 'Pending Requests' },
  { id: 'cancelled', label: 'Cancelled' }
];

export default function HostReservations() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState('all');
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchReservations = useCallback(async () => {
    try {
      setLoading(true);
      const list = await hostService.getReservations(activeTab);
      setReservations(list || []);
    } catch (err) {
      console.error('Failed to load reservations:', err);
      toast.error('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
      return;
    }
    if (user) {
      fetchReservations();
    }
  }, [user, authLoading, fetchReservations, navigate]);

  const handleAccept = async (bookingId) => {
    setActionLoading(true);
    try {
      await hostService.updateReservationStatus(bookingId, 'confirmed');
      toast.success('Reservation accepted!');
      await fetchReservations();
    } catch (err) {
      toast.error('Failed to accept reservation');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDecline = async (bookingId) => {
    const reason = window.prompt('Please provide a reason for declining (optional):');
    setActionLoading(true);
    try {
      await hostService.updateReservationStatus(bookingId, 'cancelled', reason);
      toast.success('Reservation declined');
      await fetchReservations();
    } catch (err) {
      toast.error('Failed to decline reservation');
    } finally {
      setActionLoading(false);
    }
  };

  const pendingCount = reservations.filter((r) => r.booking_status === 'pending').length;

  return (
    <div className="min-h-screen bg-gray-50/40">
      <HostNav pendingCount={pendingCount} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Reservations
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Manage incoming stay requests and review all guest bookings.
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-2 scrollbar-none">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-black text-white shadow-xs'
                  : 'bg-white text-gray-600 hover:text-black hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-4 pt-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-white rounded-2xl border border-gray-200 animate-pulse" />
            ))}
          </div>
        ) : reservations.length > 0 ? (
          <div className="space-y-4">
            {reservations.map((r) => (
              <ReservationCard
                key={r.id}
                reservation={r}
                onAccept={handleAccept}
                onDecline={handleDecline}
                actionLoading={actionLoading}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-3xl p-16 text-center text-gray-500 space-y-2">
            <h3 className="font-bold text-base text-gray-900">
              No reservations found in &ldquo;{TABS.find((t) => t.id === activeTab)?.label}&rdquo;
            </h3>
            <p className="text-xs text-gray-400">
              Bookings matching this filter will show up here.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
