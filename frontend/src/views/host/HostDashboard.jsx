import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  IoCashOutline,
  IoCalendarOutline,
  IoStar,
  IoHomeOutline,
  IoTimeOutline,
  IoArrowForward,
  IoAddOutline
} from 'react-icons/io5';
import toast from 'react-hot-toast';
import { hostService } from '../../services/host.service';
import { useAuth } from '../../contexts/AuthContext';
import HostNav from '../../components/host/HostNav';
import StatsCard from '../../components/host/StatsCard';

export default function HostDashboard() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [stats, setStats] = useState(null);
  const [actionItems, setActionItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
      return;
    }

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const data = await hostService.getStats();
        if (data) {
          setStats(data.stats);
          setActionItems(data.upcoming_action_items || []);
        }
      } catch (err) {
        console.error('Failed to load host stats:', err);
        toast.error('Could not load host dashboard');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboard();
    }
  }, [user, authLoading, navigate]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50/50">
        <div className="h-14 bg-white border-b border-gray-200" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          <div className="h-10 bg-gray-200 rounded-xl w-72 animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-white rounded-2xl border border-gray-100 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const formattedEarnings = Number(stats?.total_earnings || 0).toLocaleString('en-IN');
  const formattedPending = Number(stats?.pending_payout || 0).toLocaleString('en-IN');

  return (
    <div className="min-h-screen bg-gray-50/40">
      {/* Sticky Subnav */}
      <HostNav pendingCount={stats?.pending_reservations || 0} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Welcome back, {user?.first_name}!
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Here is what is happening across your listings today.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/host/calendar"
              className="px-4 py-2.5 bg-white border border-gray-200 hover:border-black rounded-xl text-xs sm:text-sm font-semibold text-gray-800 transition-colors shadow-xs"
            >
              View Calendar
            </Link>
            <Link
              to="/become-a-host"
              className="flex items-center gap-1.5 px-4 py-2.5 bg-black hover:bg-gray-800 text-white rounded-xl text-xs sm:text-sm font-semibold transition-all active:scale-95 shadow-xs"
            >
              <IoAddOutline className="w-4 h-4" />
              <span>Create Listing</span>
            </Link>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatsCard
            title="Total Earnings"
            value={`₹${formattedEarnings}`}
            subtitle={`₹${formattedPending} pending payout`}
            icon={IoCashOutline}
            onClick={() => navigate('/host/earnings')}
          />
          <StatsCard
            title="Active Reservations"
            value={stats?.active_reservations || 0}
            subtitle={`${stats?.total_bookings || 0} lifetime bookings`}
            icon={IoCalendarOutline}
            onClick={() => navigate('/host/reservations')}
          />
          <StatsCard
            title="Average Rating"
            value={stats?.avg_rating ? parseFloat(stats.avg_rating).toFixed(2) : '5.0'}
            subtitle={`Based on ${stats?.total_reviews || 0} reviews`}
            icon={IoStar}
          />
          <StatsCard
            title="Your Listings"
            value={`${stats?.active_listings || 0} active`}
            subtitle={`${stats?.total_listings || 0} total created`}
            icon={IoHomeOutline}
            onClick={() => navigate('/host/listings')}
          />
        </div>

        {/* Upcoming Action Items / Reservations */}
        <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight">
                Your reservations
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Upcoming guest check-ins and check-outs
              </p>
            </div>

            <Link
              to="/host/reservations"
              className="flex items-center gap-1 text-xs sm:text-sm font-semibold text-gray-700 hover:text-black underline"
            >
              <span>All reservations</span>
              <IoArrowForward className="w-3.5 h-3.5" />
            </Link>
          </div>

          {actionItems.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {actionItems.map((item) => {
                const guestName = `${item.guest_first_name || 'Guest'} ${item.guest_last_name || ''}`.trim();
                const initials = (item.guest_first_name?.[0] || 'G').toUpperCase();
                const checkInDate = new Date(item.check_in_date).toLocaleDateString('en-IN', {
                  month: 'short',
                  day: 'numeric'
                });
                const checkOutDate = new Date(item.check_out_date).toLocaleDateString('en-IN', {
                  month: 'short',
                  day: 'numeric'
                });

                return (
                  <div
                    key={item.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-4">
                      {item.guest_avatar_url ? (
                        <img
                          src={item.guest_avatar_url}
                          alt={guestName}
                          className="w-12 h-12 rounded-full object-cover border border-gray-200"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-sm border border-primary/20">
                          {initials}
                        </div>
                      )}

                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-gray-900">{guestName}</h4>
                          {item.timeline_status === 'check_in_today' && (
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              Checking in today
                            </span>
                          )}
                          {item.timeline_status === 'check_out_today' && (
                            <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              Checking out today
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 font-medium mt-0.5 truncate max-w-sm sm:max-w-md">
                          {item.property_title}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {checkInDate} – {checkOutDate} · {item.total_nights} nights · {item.guests_count} guests
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 pl-16 sm:pl-0">
                      <div className="text-left sm:text-right">
                        <span className="text-xs text-gray-400 font-medium">Payout</span>
                        <p className="text-sm font-bold text-gray-900">
                          ₹{Number(item.host_payout || 0).toLocaleString('en-IN')}
                        </p>
                      </div>

                      <Link
                        to={`/inbox?conversationId=${item.property_id}`}
                        className="px-3 py-1.5 border border-gray-200 hover:border-black rounded-lg text-xs font-semibold text-gray-700 transition-colors"
                      >
                        Message
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-sm text-gray-500 space-y-2">
              <p className="font-semibold text-gray-800">You do not have any upcoming reservations</p>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                Keep your calendar and pricing up to date to attract more travelers.
              </p>
              <div className="pt-2">
                <Link
                  to="/host/calendar"
                  className="inline-block border border-gray-300 hover:border-black px-4 py-2 rounded-xl text-xs font-semibold text-gray-800"
                >
                  Manage calendar
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
