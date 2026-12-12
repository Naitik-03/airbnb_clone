import React, { useState, useEffect, useCallback } from 'react';
import { FiStar, FiExternalLink, FiCheckCircle, FiClock, FiAward } from 'react-icons/fi';
import toast from 'react-hot-toast';
import adminService from '../../services/admin.service';
import DataTable from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import { formatCurrency } from '../../utils/formatters';

export default function ListingManagement() {
  const [listings, setListings] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('');
  const [featuredFilter, setFeaturedFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit,
        search,
        ...(approvalFilter !== '' && { approved: approvalFilter }),
        ...(featuredFilter !== '' && { featured: featuredFilter })
      };
      const res = await adminService.getListings(params);
      const data = res.data || res;
      setListings(data.listings || []);
      setTotalCount(data.total_count || 0);
    } catch (err) {
      console.error('Failed to load listings:', err);
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, approvalFilter, featuredFilter]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleApprove = async (propertyId, currentVal) => {
    try {
      const newVal = !currentVal;
      await adminService.approveListing(propertyId, newVal ? 'approved' : 'pending');
      toast.success(newVal ? 'Listing approved and live' : 'Listing marked pending');
      setListings((prev) =>
        prev.map((l) => (l.id === propertyId ? { ...l, is_approved: newVal ? 1 : 0 } : l))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update approval status');
    }
  };

  const handleToggleFeatured = async (propertyId, currentVal) => {
    try {
      const newVal = !currentVal;
      await adminService.toggleFeaturedListing(propertyId, newVal);
      toast.success(newVal ? 'Added to Featured listings' : 'Removed from Featured');
      setListings((prev) =>
        prev.map((l) => (l.id === propertyId ? { ...l, is_featured: newVal ? 1 : 0 } : l))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to toggle featured');
    }
  };

  const filterOptions = [
    { label: 'All Listings', value: '' },
    { label: 'Approved Live', value: '1' },
    { label: 'Pending Review', value: '0' }
  ];

  const columns = [
    {
      header: 'Property Details',
      accessor: 'title',
      sortable: true,
      render: (l) => (
        <div className="flex items-center gap-3">
          {l.cover_image ? (
            <img
              src={l.cover_image}
              alt={l.title}
              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-[10px] text-slate-400 shrink-0 font-medium">
              No photo
            </div>
          )}
          <div className="min-w-0">
            <h4 className="font-bold text-slate-900 truncate max-w-xs">{l.title}</h4>
            <p className="text-xs text-slate-500">
              {l.city}, {l.state} · <span className="font-semibold text-slate-700">{formatCurrency(l.price_per_night)}</span>/night
            </p>
          </div>
        </div>
      )
    },
    {
      header: 'Host Details',
      accessor: 'host_first_name',
      render: (l) => (
        <div>
          <p className="font-semibold text-slate-800 text-xs">
            {l.host_first_name} {l.host_last_name}
          </p>
          <p className="text-[11px] text-slate-400">{l.host_email}</p>
        </div>
      )
    },
    {
      header: 'Rating / Stays',
      accessor: 'avg_rating',
      sortable: true,
      render: (l) => (
        <div className="flex items-center gap-1.5 text-xs">
          <div className="flex items-center gap-1 font-bold text-slate-900">
            <FiStar className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>{parseFloat(l.avg_rating || 5.0).toFixed(2)}</span>
          </div>
          <span className="text-slate-300">·</span>
          <span className="text-slate-500">{l.total_bookings || 0} stays</span>
        </div>
      )
    },
    {
      header: 'Approval Status',
      accessor: 'is_approved',
      render: (l) => {
        const isApproved = l.is_approved === 1;
        return (
          <button
            type="button"
            onClick={() => handleApprove(l.id, isApproved)}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              isApproved
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
            }`}
          >
            {isApproved ? (
              <FiCheckCircle className="w-3.5 h-3.5" />
            ) : (
              <FiClock className="w-3.5 h-3.5" />
            )}
            <span>{isApproved ? 'Approved' : 'Pending'}</span>
          </button>
        );
      }
    },
    {
      header: 'Featured',
      accessor: 'is_featured',
      render: (l) => {
        const isFeatured = l.is_featured === 1;
        return (
          <button
            type="button"
            onClick={() => handleToggleFeatured(l.id, isFeatured)}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              isFeatured
                ? 'bg-rose-50 border-rose-200 text-rose-600 shadow-xs'
                : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-800'
            }`}
            title={isFeatured ? 'Remove from Featured' : 'Mark as Featured on Homepage'}
          >
            <FiAward className="w-4 h-4" />
          </button>
        );
      }
    },
    {
      header: 'Preview',
      accessor: 'actions',
      render: (l) => (
        <a
          href={`http://localhost:5173/properties/${l.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900 border border-slate-200 hover:bg-slate-100 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
        >
          <FiExternalLink className="w-3.5 h-3.5" />
          <span>View</span>
        </a>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Listing Management & Moderation
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Review host properties, grant verification approvals, and curate featured stays across India.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={listings}
        total={totalCount}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={setLimit}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search listings by title, city, host name..."
        filterOptions={filterOptions}
        activeFilter={approvalFilter}
        onFilterChange={setApprovalFilter}
        loading={loading}
        emptyTitle="No listings found"
        emptyDescription="No listings match the specified filter criteria."
      />
    </div>
  );
}
