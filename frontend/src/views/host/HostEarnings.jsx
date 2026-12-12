import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IoCashOutline,
  IoTimeOutline,
  IoCheckmarkCircleOutline,
  IoDownloadOutline
} from 'react-icons/io5';
import toast from 'react-hot-toast';
import { hostService } from '../../services/host.service';
import { useAuth } from '../../contexts/AuthContext';
import HostNav from '../../components/host/HostNav';
import StatsCard from '../../components/host/StatsCard';
import EarningsChart from '../../components/host/EarningsChart';

export default function HostEarnings() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [earningsData, setEarningsData] = useState(null);
  const [payoutsData, setPayoutsData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchEarningsAndPayouts = useCallback(async () => {
    try {
      setLoading(true);
      const [earningsRes, payoutsRes] = await Promise.all([
        hostService.getEarnings(selectedYear),
        hostService.getPayouts(50, 0)
      ]);
      setEarningsData(earningsRes);
      setPayoutsData(payoutsRes);
    } catch (err) {
      console.error('Failed to load earnings:', err);
      toast.error('Failed to load earnings data');
    } finally {
      setLoading(false);
    }
  }, [selectedYear]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
      return;
    }
    if (user) {
      fetchEarningsAndPayouts();
    }
  }, [user, authLoading, fetchEarningsAndPayouts, navigate]);

  const handleExportCSV = () => {
    if (!payoutsData?.payouts || payoutsData.payouts.length === 0) {
      toast('No transaction history to export', { icon: 'ℹ️' });
      return;
    }

    const headers = ['Booking Code', 'Property', 'Guest', 'Check-in', 'Check-out', 'Host Payout (INR)', 'Status'];
    const rows = payoutsData.payouts.map((p) => [
      p.booking_code,
      `"${p.property_title?.replace(/"/g, '""') || ''}"`,
      `"${p.guest_first_name || ''} ${p.guest_last_name || ''}"`,
      p.check_in_date,
      p.check_out_date,
      p.host_payout,
      p.payout_status
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `airbnb_earnings_${selectedYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Earnings statement downloaded');
  };

  const formattedPaidOut = Number(payoutsData?.summary?.total_paid_out || 0).toLocaleString('en-IN');
  const formattedUpcoming = Number(payoutsData?.summary?.upcoming_payout || 0).toLocaleString('en-IN');
  const formattedYearTotal = Number(earningsData?.total_earnings || 0).toLocaleString('en-IN');

  return (
    <div className="min-h-screen bg-gray-50/40">
      <HostNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {/* Header & Year Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Earnings & Payouts
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Track revenue, upcoming guest disbursements, and payout statements.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
              className="bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-black shadow-xs"
            >
              {[currentYear, currentYear - 1, currentYear - 2].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 bg-white border border-gray-200 hover:border-black rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-gray-800 transition-colors shadow-xs"
            >
              <IoDownloadOutline className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* 3 Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <StatsCard
            title={`${selectedYear} Total Earnings`}
            value={`₹${formattedYearTotal}`}
            subtitle={`Net payouts recorded for ${selectedYear}`}
            icon={IoCashOutline}
          />
          <StatsCard
            title="Scheduled Payouts"
            value={`₹${formattedUpcoming}`}
            subtitle="To be disbursed upon guest check-out"
            icon={IoTimeOutline}
          />
          <StatsCard
            title="Lifetime Paid Out"
            value={`₹${formattedPaidOut}`}
            subtitle={`${payoutsData?.summary?.total_payout_bookings || 0} completed bookings`}
            icon={IoCheckmarkCircleOutline}
          />
        </div>

        {/* Monthly Earnings Chart */}
        <EarningsChart data={earningsData?.monthly || []} />

        {/* Payouts / Transactions Table */}
        <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight">
                Payout history
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Completed and upcoming disbursements
              </p>
            </div>
          </div>

          {payoutsData?.payouts && payoutsData.payouts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 uppercase text-[11px] tracking-wider">
                    <th className="pb-3 font-semibold">Booking</th>
                    <th className="pb-3 font-semibold">Guest</th>
                    <th className="pb-3 font-semibold">Dates</th>
                    <th className="pb-3 font-semibold">Total Paid</th>
                    <th className="pb-3 font-semibold">Host Payout</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {payoutsData.payouts.map((p) => {
                    const guestName = `${p.guest_first_name || 'Guest'} ${p.guest_last_name || ''}`.trim();
                    const checkIn = p.check_in_date
                      ? new Date(p.check_in_date).toLocaleDateString('en-IN', {
                          month: 'short',
                          day: 'numeric'
                        })
                      : '';
                    const checkOut = p.check_out_date
                      ? new Date(p.check_out_date).toLocaleDateString('en-IN', {
                          month: 'short',
                          day: 'numeric'
                        })
                      : '';

                    return (
                      <tr key={p.booking_id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="py-4 pr-3">
                          <span className="font-mono font-bold text-gray-900 block">
                            #{p.booking_code}
                          </span>
                          <span className="text-xs text-gray-500 truncate block max-w-xs">
                            {p.property_title}
                          </span>
                        </td>
                        <td className="py-4 pr-3 font-medium text-gray-800">
                          {guestName}
                        </td>
                        <td className="py-4 pr-3 text-gray-600 font-medium whitespace-nowrap">
                          {checkIn} – {checkOut}
                          <span className="text-xs text-gray-400 block font-normal">
                            {p.total_nights} nights
                          </span>
                        </td>
                        <td className="py-4 pr-3 text-gray-600 font-medium">
                          ₹{Number(p.total_amount || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-4 pr-3 font-extrabold text-gray-900">
                          ₹{Number(p.host_payout || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-4">
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                              p.payout_status === 'completed'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : p.payout_status === 'scheduled'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {p.payout_status === 'completed'
                              ? 'Paid'
                              : p.payout_status === 'scheduled'
                              ? 'Scheduled'
                              : 'Cancelled'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-sm text-gray-500">
              No payout history recorded yet.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
