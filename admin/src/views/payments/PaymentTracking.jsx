import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  FiDollarSign,
  FiTrendingUp,
  FiCreditCard,
  FiDownload
} from 'react-icons/fi';
import adminService from '../../services/admin.service';
import DataTable from '../../components/common/DataTable';
import StatsCard from '../../components/common/StatsCard';
import Badge from '../../components/common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function PaymentTracking() {
  const [bookings, setBookings] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Financial aggregates
  const [financials, setFinancials] = useState({
    grossVolume: 0,
    platformCommission: 0,
    hostPayouts: 0,
    taxes: 0
  });

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit,
        search,
        ...(paymentStatusFilter && { payment_status: paymentStatusFilter })
      };
      const [bookingsRes, reportsRes] = await Promise.all([
        adminService.getBookings(params),
        adminService.getReports()
      ]);

      const data = bookingsRes.data || bookingsRes;
      setBookings(data.bookings || []);
      setTotalCount(data.total_count || 0);

      const repData = reportsRes.data || reportsRes;
      if (repData?.revenue_trends) {
        const gross = repData.revenue_trends.reduce(
          (acc, r) => acc + (Number(r.gross_booking_value) || 0),
          0
        );
        const commission = repData.revenue_trends.reduce(
          (acc, r) => acc + (Number(r.platform_revenue) || 0),
          0
        );
        const payouts = repData.revenue_trends.reduce(
          (acc, r) => acc + (Number(r.host_payouts) || 0),
          0
        );
        const tax = repData.revenue_trends.reduce(
          (acc, r) => acc + (Number(r.taxes) || 0),
          0
        );

        setFinancials({
          grossVolume: gross,
          platformCommission: commission,
          hostPayouts: payouts,
          taxes: tax
        });
      }
    } catch (err) {
      console.error('Failed to load payments:', err);
      toast.error('Failed to load transaction data');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, paymentStatusFilter]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleExportCSV = () => {
    if (bookings.length === 0) {
      toast.error('No transactions available to export');
      return;
    }

    const headers = [
      'Booking Code',
      'Guest Name',
      'Guest Email',
      'Host Name',
      'Host Email',
      'Total Amount (INR)',
      'Service Fee (INR)',
      'Host Payout (INR)',
      'Payment Status',
      'Method',
      'Created Date'
    ];

    const rows = bookings.map((b) => [
      b.booking_code,
      `"${b.guest_first_name} ${b.guest_last_name}"`,
      b.guest_email,
      `"${b.host_first_name} ${b.host_last_name}"`,
      b.host_email,
      b.total_amount,
      b.service_fee,
      b.host_payout,
      b.payment_status,
      b.payment_method || 'CARD',
      b.created_at
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `airbnb_transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Transactions CSV exported successfully');
  };

  const filterOptions = [
    { label: 'All Payments', value: '' },
    { label: 'Paid / Completed', value: 'completed' },
    { label: 'Pending', value: 'pending' },
    { label: 'Refunded', value: 'refunded' }
  ];

  const columns = [
    {
      header: 'Booking Code',
      accessor: 'booking_code',
      sortable: true,
      render: (b) => (
        <div>
          <span className="font-mono font-bold text-slate-900 text-xs bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
            {b.booking_code}
          </span>
          <p className="text-[10px] text-slate-400 mt-1">Ref #{b.id}</p>
        </div>
      )
    },
    {
      header: 'Guest / Payer',
      accessor: 'guest_first_name',
      render: (b) => (
        <div className="max-w-[160px]">
          <p className="text-xs font-semibold text-slate-900 truncate">
            {b.guest_first_name} {b.guest_last_name}
          </p>
          <p className="text-[11px] text-slate-400 truncate">{b.guest_email}</p>
        </div>
      )
    },
    {
      header: 'Host Beneficiary',
      accessor: 'host_first_name',
      render: (b) => (
        <div className="max-w-[160px]">
          <p className="text-xs font-semibold text-slate-900 truncate">
            {b.host_first_name} {b.host_last_name}
          </p>
          <p className="text-[11px] text-slate-400 truncate">{b.host_email}</p>
        </div>
      )
    },
    {
      header: 'Gross Volume',
      accessor: 'total_amount',
      sortable: true,
      render: (b) => (
        <span className="font-bold text-slate-900 text-xs sm:text-sm">
          {formatCurrency(b.total_amount)}
        </span>
      )
    },
    {
      header: 'Platform Fee (14%)',
      accessor: 'service_fee',
      render: (b) => (
        <span className="font-bold text-rose-600 text-xs">
          +{formatCurrency(b.service_fee)}
        </span>
      )
    },
    {
      header: 'Host Net Payout',
      accessor: 'host_payout',
      render: (b) => (
        <span className="font-semibold text-slate-700 text-xs">
          {formatCurrency(b.host_payout)}
        </span>
      )
    },
    {
      header: 'Method',
      accessor: 'payment_method',
      render: (b) => (
        <span className="font-mono text-[11px] text-slate-600 uppercase font-semibold">
          {b.payment_method || 'UPI / CARD'}
        </span>
      )
    },
    {
      header: 'Payment Status',
      accessor: 'payment_status',
      render: (b) => {
        const s = b.payment_status?.toLowerCase();
        let variant = 'default';
        if (s === 'paid' || s === 'completed') variant = 'success';
        else if (s === 'pending') variant = 'warning';
        else if (s === 'refunded') variant = 'purple';

        return <Badge variant={variant}>{b.payment_status || 'Paid'}</Badge>;
      }
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Financial Ledger & Payouts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time tracking of platform commissions, GST taxes, and host payout settlements.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer self-start sm:self-auto"
        >
          <FiDownload className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Top 4 Financial Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard
          title="Gross Booking Volume"
          value={formatCurrency(financials.grossVolume)}
          subtitle="Total transacted booking value"
          icon={FiDollarSign}
          color="slate"
        />
        <StatsCard
          title="Platform Revenue (14%)"
          value={formatCurrency(financials.platformCommission)}
          subtitle="Net service commissions retained"
          icon={FiTrendingUp}
          color="rose"
        />
        <StatsCard
          title="Host Disbursements"
          value={formatCurrency(financials.hostPayouts)}
          subtitle="Disbursed directly to hosts"
          icon={FiCreditCard}
          color="emerald"
        />
        <StatsCard
          title="Taxes Collected"
          value={formatCurrency(financials.taxes)}
          subtitle="GST & statutory hospitality tax"
          icon={FiDollarSign}
          color="indigo"
        />
      </div>

      <DataTable
        columns={columns}
        data={bookings}
        total={totalCount}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={setLimit}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search by booking code, guest, host..."
        filterOptions={filterOptions}
        activeFilter={paymentStatusFilter}
        onFilterChange={setPaymentStatusFilter}
        loading={loading}
        emptyTitle="No financial records found"
        emptyDescription="No transactions match the specified search or payment filters."
      />
    </div>
  );
}
