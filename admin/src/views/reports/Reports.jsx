import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  FiTrendingUp,
  FiCalendar,
  FiDollarSign,
  FiUsers,
  FiHome,
  FiStar,
  FiAward
} from 'react-icons/fi';
import adminService from '../../services/admin.service';
import Chart from '../../components/common/Chart';
import StatsCard from '../../components/common/StatsCard';
import Badge from '../../components/common/Badge';
import { formatCurrency, formatCompactCurrency } from '../../utils/formatters';

export default function Reports() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [reportsData, setReportsData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getReports({ year: selectedYear });
      const data = res.data || res;
      setReportsData(data);
    } catch (err) {
      console.error('Failed to load reports:', err);
      toast.error('Failed to load analytics reports');
    } finally {
      setLoading(false);
    }
  }, [selectedYear]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Aggregate Annual Stats
  const annualGross = (reportsData?.revenue_trends || []).reduce(
    (sum, r) => sum + (Number(r.gross_booking_value) || 0),
    0
  );
  const annualPlatformRev = (reportsData?.revenue_trends || []).reduce(
    (sum, r) => sum + (Number(r.platform_revenue) || 0),
    0
  );
  const annualBookings = (reportsData?.booking_trends || []).reduce(
    (sum, b) => sum + (Number(b.total_bookings) || 0),
    0
  );
  const annualUsers = (reportsData?.user_trends || []).reduce(
    (sum, u) => sum + (Number(u.total_registered) || 0),
    0
  );

  return (
    <div className="space-y-8">
      {/* Header with Year Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Business Intelligence & Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            In-depth annual breakdown of platform volume, revenue yields, user acquisition, and leaderboards.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs self-start sm:self-auto">
          <FiCalendar className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-700">Financial Year:</span>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="text-xs font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
          >
            <option value={2026}>2026</option>
            <option value={2025}>2025</option>
            <option value={2024}>2024</option>
          </select>
        </div>
      </div>

      {/* Top Annual KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard
          title="Gross Bookings Value"
          value={formatCompactCurrency(annualGross)}
          subtitle={`Annual gross GMV in ${selectedYear}`}
          icon={FiDollarSign}
          color="slate"
        />

        <StatsCard
          title="Platform Take Revenue"
          value={formatCompactCurrency(annualPlatformRev)}
          subtitle="Net service commissions (14%)"
          icon={FiTrendingUp}
          color="rose"
        />

        <StatsCard
          title="Total Reservations"
          value={annualBookings.toLocaleString('en-IN')}
          subtitle="Confirmed & completed stays"
          icon={FiCalendar}
          color="indigo"
        />

        <StatsCard
          title="New Accounts"
          value={annualUsers.toLocaleString('en-IN')}
          subtitle="Registered guests & hosts"
          icon={FiUsers}
          color="emerald"
        />
      </div>

      {/* Analytical Charts */}
      {loading ? (
        <div className="h-64 flex items-center justify-center bg-white rounded-2xl border border-slate-200">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Chart
            title="Monthly Gross Booking Value (₹)"
            subtitle={`Gross transactions processed per month in ${selectedYear}`}
            data={reportsData?.revenue_trends || []}
            labelKey="month_name"
            valueKey="gross_booking_value"
            color="rose"
            formatValue={(v) => formatCurrency(v)}
          />

          <Chart
            title="Monthly Reservation Volume"
            subtitle={`Total booking count recorded per month in ${selectedYear}`}
            data={reportsData?.booking_trends || []}
            labelKey="month_name"
            valueKey="total_bookings"
            color="slate"
            formatValue={(v) => `${v} bookings`}
          />

          <Chart
            title="Net Platform Commission Yield (₹)"
            subtitle="Platform service commissions retained (14%)"
            data={reportsData?.revenue_trends || []}
            labelKey="month_name"
            valueKey="platform_revenue"
            color="slate"
            formatValue={(v) => formatCurrency(v)}
          />

          <Chart
            title="User Acquisition Trend"
            subtitle="New host and guest signups"
            data={reportsData?.user_trends || []}
            labelKey="month_name"
            valueKey="total_registered"
            color="rose"
            formatValue={(v) => `${v} users`}
          />
        </div>
      )}

      {/* Leaderboard Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 10 Listings */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <FiHome className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Top-Performing Properties</h3>
              <p className="text-xs text-slate-400">Ranked by gross revenue and stay volume</p>
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 font-bold">Listing</th>
                  <th className="py-2.5 font-bold">Location</th>
                  <th className="py-2.5 font-bold text-center">Rating</th>
                  <th className="py-2.5 font-bold text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reportsData?.top_listings || []).map((l, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 font-semibold text-slate-900 max-w-[170px] truncate" title={l.title}>
                      <span className="text-slate-400 mr-1.5 font-mono">#{i + 1}</span>
                      {l.title}
                    </td>
                    <td className="py-3 text-slate-500">{l.city || 'India'}</td>
                    <td className="py-3 text-center">
                      <span className="inline-flex items-center gap-0.5 font-bold text-slate-800">
                        <FiStar className="w-3 h-3 text-amber-500 fill-amber-500" />
                        {Number(l.avg_rating || 5.0).toFixed(1)}
                      </span>
                    </td>
                    <td className="py-3 text-right font-bold text-slate-900">
                      {formatCurrency(l.total_revenue || 0)}
                    </td>
                  </tr>
                ))}
                {(!reportsData?.top_listings || reportsData.top_listings.length === 0) && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-400">
                      No listing performance records for {selectedYear}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top 10 Hosts */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FiAward className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Superhost Leaderboard</h3>
              <p className="text-xs text-slate-400">Highest earning hosts across the country</p>
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 font-bold">Host</th>
                  <th className="py-2.5 font-bold">Listings</th>
                  <th className="py-2.5 font-bold text-center">Status</th>
                  <th className="py-2.5 font-bold text-right">Net Payouts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reportsData?.top_hosts || []).map((h, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 font-semibold text-slate-900 max-w-[170px] truncate">
                      <span className="text-slate-400 mr-1.5 font-mono">#{i + 1}</span>
                      {h.first_name} {h.last_name}
                    </td>
                    <td className="py-3 text-slate-500">{h.listings_count || 1} stays</td>
                    <td className="py-3 text-center">
                      {h.is_superhost === 1 ? (
                        <Badge variant="rose">Superhost</Badge>
                      ) : (
                        <Badge variant="default">Verified</Badge>
                      )}
                    </td>
                    <td className="py-3 text-right font-bold text-slate-900">
                      {formatCurrency(h.total_earnings || 0)}
                    </td>
                  </tr>
                ))}
                {(!reportsData?.top_hosts || reportsData.top_hosts.length === 0) && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-400">
                      No host earnings records for {selectedYear}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
