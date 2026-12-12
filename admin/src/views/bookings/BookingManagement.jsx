import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  FiCalendar,
  FiHome,
  FiDollarSign,
  FiXCircle
} from 'react-icons/fi';
import adminService from '../../services/admin.service';
import DataTable from '../../components/common/DataTable';
import ConfirmModal from '../../components/common/ConfirmModal';
import Badge from '../../components/common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function BookingManagement() {
  const [bookings, setBookings] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Cancellation Modal state
  const [cancelModal, setCancelModal] = useState({
    isOpen: false,
    booking: null,
    reason: 'Administrative dispute resolution'
  });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit,
        search,
        ...(statusFilter && { status: statusFilter })
      };
      const res = await adminService.getBookings(params);
      const data = res.data || res;
      setBookings(data.bookings || []);
      setTotalCount(data.total_count || 0);
    } catch (err) {
      console.error('Failed to load bookings:', err);
      toast.error('Failed to load platform bookings');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleOpenCancelModal = (booking) => {
    setCancelModal({
      isOpen: true,
      booking,
      reason: 'Administrative cancellation'
    });
  };

  const handleConfirmCancel = async () => {
    if (!cancelModal.booking) return;
    try {
      setActionLoading(true);
      await adminService.cancelBooking(cancelModal.booking.id, cancelModal.reason);
      toast.success(`Booking ${cancelModal.booking.booking_code} cancelled`);
      setCancelModal({ isOpen: false, booking: null, reason: '' });
      fetchBookings();
    } catch (err) {
      console.error('Failed to cancel booking:', err);
      toast.error(err.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setActionLoading(false);
    }
  };

  const filterOptions = [
    { label: 'All Bookings', value: '' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'Completed', value: 'completed' },
    { label: 'Cancelled', value: 'cancelled' },
    { label: 'Pending', value: 'pending' }
  ];

  const getStatusBadge = (status) => {
    const s = status?.toLowerCase();
    if (s === 'confirmed') return <Badge variant="success">Confirmed</Badge>;
    if (s === 'completed') return <Badge variant="indigo">Completed</Badge>;
    if (s === 'cancelled') return <Badge variant="danger">Cancelled</Badge>;
    if (s === 'pending') return <Badge variant="warning">Pending</Badge>;
    return <Badge>{status}</Badge>;
  };

  const getPaymentBadge = (status) => {
    const s = status?.toLowerCase();
    if (s === 'paid' || s === 'completed') return <Badge variant="success">Paid</Badge>;
    if (s === 'refunded') return <Badge variant="purple">Refunded</Badge>;
    if (s === 'pending') return <Badge variant="warning">Pending</Badge>;
    return <Badge>{status || 'N/A'}</Badge>;
  };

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
      header: 'Listing',
      accessor: 'property_title',
      render: (b) => (
        <div className="max-w-[200px]">
          <p className="text-xs font-semibold text-slate-900 truncate" title={b.property_title}>
            {b.property_title}
          </p>
          <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
            <FiHome className="w-3 h-3" />
            <span>{b.property_city || 'India'}</span>
          </p>
        </div>
      )
    },
    {
      header: 'Guest',
      accessor: 'guest_first_name',
      render: (b) => (
        <div className="max-w-[150px]">
          <p className="text-xs font-semibold text-slate-900 truncate">
            {b.guest_first_name} {b.guest_last_name}
          </p>
          <p className="text-[11px] text-slate-400 truncate" title={b.guest_email}>
            {b.guest_email}
          </p>
        </div>
      )
    },
    {
      header: 'Host',
      accessor: 'host_first_name',
      render: (b) => (
        <div className="max-w-[150px]">
          <p className="text-xs font-semibold text-slate-900 truncate">
            {b.host_first_name} {b.host_last_name}
          </p>
          <p className="text-[11px] text-slate-400 truncate" title={b.host_email}>
            {b.host_email}
          </p>
        </div>
      )
    },
    {
      header: 'Stay Schedule',
      accessor: 'check_in_date',
      sortable: true,
      render: (b) => (
        <div className="text-xs text-slate-700 whitespace-nowrap">
          <p className="font-semibold text-slate-900">
            {formatDate(b.check_in_date)} → {formatDate(b.check_out_date)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {b.total_nights} nights · {b.guests_count || 1} guest(s)
          </p>
        </div>
      )
    },
    {
      header: 'Gross Total',
      accessor: 'total_amount',
      sortable: true,
      render: (b) => (
        <div className="whitespace-nowrap">
          <p className="text-xs font-bold text-slate-900">
            {formatCurrency(b.total_amount)}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Payout: {formatCurrency(b.host_payout)}
          </p>
        </div>
      )
    },
    {
      header: 'Booking Status',
      accessor: 'booking_status',
      render: (b) => getStatusBadge(b.booking_status)
    },
    {
      header: 'Payment',
      accessor: 'payment_status',
      render: (b) => (
        <div>
          {getPaymentBadge(b.payment_status)}
          <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-wider font-semibold">
            {b.payment_method || 'CARD'}
          </p>
        </div>
      )
    },
    {
      header: 'Action',
      accessor: 'actions',
      render: (b) => {
        const canCancel = b.booking_status === 'confirmed' || b.booking_status === 'pending';
        if (!canCancel) return <span className="text-xs text-slate-400">—</span>;

        return (
          <button
            type="button"
            onClick={() => handleOpenCancelModal(b)}
            className="text-xs font-semibold px-2.5 py-1 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg transition-all cursor-pointer flex items-center gap-1"
          >
            <FiXCircle className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
        );
      }
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Reservations & Bookings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Audit all traveler reservations, inspect payment transactions, and manage cancellations.
        </p>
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
        searchPlaceholder="Search by code (AB-XXXXXX), property, guest, host..."
        filterOptions={filterOptions}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        loading={loading}
        emptyTitle="No bookings found"
        emptyDescription="No reservations match the specified search or filter criteria."
      />

      <ConfirmModal
        isOpen={cancelModal.isOpen}
        onClose={() => setCancelModal({ isOpen: false, booking: null, reason: '' })}
        onConfirm={handleConfirmCancel}
        loading={actionLoading}
        title="Administrative Booking Cancellation"
        message={`Are you sure you want to cancel booking ${cancelModal.booking?.booking_code} (${cancelModal.booking?.property_title})? Dates will be unblocked on the host calendar, and an administrative refund will be logged.`}
        confirmText="Confirm Cancellation"
        danger={true}
      />
    </div>
  );
}
