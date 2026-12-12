import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiUsers,
  FiHome,
  FiCalendar,
  FiDollarSign,
  FiStar,
  FiTrendingUp,
  FiAlertTriangle,
  FiArrowRight
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import adminService from '../../services/admin.service';
import StatsCard from '../../components/common/StatsCard';
import Chart from '../../components/common/Chart';
import { formatCurrency, formatCompactCurrency } from '../../utils/formatters';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const [statsRes, reportsRes] = await Promise.all([
          adminService.getDashboardStats(),
          adminService.getReports({ year: new Date().getFullYear() })
        ]);
        setStats(statsRes.data || statsRes);
        setReports(reportsRes.data || reportsRes);
      } catch (err) {
        console.error('Failed to load admin dashboard:', err);
        toast.error('Failed to load dashboard metrics');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 rounded-lg w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-36 bg-white rounded-2xl border border-slate-200" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-white rounded-2xl border border-slate-200" />
          <div className="h-72 bg-white rounded-2xl border border-slate-200" />
        </div>
      </div>
    );
  }

  const grossRevenue = Number(stats?.total_revenue || 0);
  const platformCommission = Number(stats?.total_platform_commission || 0);
  const hostPayouts = Number(stats?.total_host_payouts || 0);
  const pendingApprovals = Number(stats?.pending_approval_listings || 0);

  return (
    <div className="space-y-7">
      {/* Page Title & Operational Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Platform Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time operations, inventory, and transaction metrics across India.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/reports')}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <span>View Full Reports</span>
            <FiArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div onClick={() => navigate('/users')} className="cursor-pointer">
          <StatsCard
            title="Total Users"
            value={Number(stats?.total_users || 0).toLocaleString('en-IN')}
            subtitle={`${stats?.total_hosts || 0} hosts · ${stats?.total_guests || 0} guests`}
            icon={FiUsers}
            color="slate"
          />
        </div>

        <div onClick={() => navigate('/listings')} className="cursor-pointer">
          <StatsCard
            title="Active Inventory"
            value={Number(stats?.total_listings || 0).toLocaleString('en-IN')}
            subtitle={`${stats?.active_listings || 0} live · ${pendingApprovals} pending review`}
            icon={FiHome}
            color="rose"
          />
        </div>

        <div onClick={() => navigate('/bookings')} className="cursor-pointer">
          <StatsCard
            title="Total Bookings"
            value={Number(stats?.total_bookings || 0).toLocaleString('en-IN')}
            subtitle={`${stats?.confirmed_bookings || 0} active · ${stats?.completed_bookings || 0} completed`}
            icon={FiCalendar}
            color="indigo"
          />
        </div>

        <div onClick={() => navigate('/payments')} className="cursor-pointer">
          <StatsCard
            title="Gross Volume"
            value={formatCompactCurrency(grossRevenue)}
            subtitle={`Earned ${formatCompactCurrency(platformCommission)} fee`}
            icon={FiDollarSign}
            color="emerald"
          />
        </div>
      </div>

      {/* Pending Listings Action Alert */}
      {pendingApprovals > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-amber-800 text-xs sm:text-sm">
            <FiAlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-600" />
            <span>
              <strong>{pendingApprovals} new property listing(s)</strong> require administrative compliance verification before going live on the platform.
            </span>
          </div>

          <button
            onClick={() => navigate('/listings?status=pending')}
            className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer shadow-xs"
          >
            Review Listings Now
          </button>
        </div>
      )}

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Chart
          title="Monthly Booking Velocity"
          subtitle="Total platform reservations recorded per month (2026)"
          data={reports?.booking_trends || []}
          labelKey="month_name"
          valueKey="total_count"
          color="slate"
          formatValue={(v) => `${v} bookings`}
        />

        <Chart
          title="Revenue & Commission Growth"
          subtitle="Monthly gross booking value in INR (₹)"
          data={reports?.revenue_trends || []}
          labelKey="month_name"
          valueKey="platform_revenue"
          color="rose"
          formatValue={(v) => formatCurrency(v)}
        />
      </div>

      {/* Secondary Highlights Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div onClick={() => navigate('/payments')} className="cursor-pointer">
          <StatsCard
            title="Host Disbursements"
            value={formatCurrency(hostPayouts)}
            subtitle="Disbursed directly to Indian property hosts"
            icon={FiDollarSign}
            color="emerald"
          />
        </div>

        <div onClick={() => navigate('/reviews')} className="cursor-pointer">
          <StatsCard
            title="Platform Avg Rating"
            value={`${parseFloat(stats?.platform_avg_rating || 5.0).toFixed(2)} ★`}
            subtitle={`Calculated across ${stats?.total_reviews || 0} reviews`}
            icon={FiStar}
            color="amber"
          />
        </div>

        <div onClick={() => navigate('/users')} className="cursor-pointer">
          <StatsCard
            title="30-Day Growth"
            value={`+${stats?.new_users_30d || 0}`}
            subtitle="Verified guest and host registrations"
            icon={FiTrendingUp}
            color="indigo"
          />
        </div>
      </div>
    </div>
  );
}
