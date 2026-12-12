import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  FiStar,
  FiEye,
  FiEyeOff,
  FiMessageSquare,
  FiHome,
  FiUser
} from 'react-icons/fi';
import adminService from '../../services/admin.service';
import DataTable from '../../components/common/DataTable';
import ConfirmModal from '../../components/common/ConfirmModal';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import { formatDate } from '../../utils/formatters';

export default function ReviewManagement() {
  const [reviews, setReviews] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Detail Modal & Moderation Confirm Modal
  const [selectedReview, setSelectedReview] = useState(null);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    review: null,
    targetStatus: null
  });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit,
        search,
        ...(statusFilter !== '' && { status: statusFilter })
      };
      const res = await adminService.getReviews(params);
      const data = res.data || res;
      setReviews(data.reviews || []);
      setTotalCount(data.total_count || 0);
    } catch (err) {
      console.error('Failed to load reviews:', err);
      toast.error('Failed to load traveler reviews');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleOpenConfirmModal = (review, targetStatus) => {
    setConfirmModal({
      isOpen: true,
      review,
      targetStatus
    });
  };

  const handleConfirmStatusToggle = async () => {
    if (!confirmModal.review) return;
    try {
      setActionLoading(true);
      await adminService.moderateReview(confirmModal.review.id, confirmModal.targetStatus);
      toast.success(
        confirmModal.targetStatus === 1
          ? 'Review restored and visible on listing'
          : 'Review hidden from public view'
      );
      setConfirmModal({ isOpen: false, review: null, targetStatus: null });
      fetchReviews();
    } catch (err) {
      console.error('Failed to update review status:', err);
      toast.error(err.response?.data?.message || 'Failed to moderate review');
    } finally {
      setActionLoading(false);
    }
  };

  const filterOptions = [
    { label: 'All Reviews', value: '' },
    { label: 'Active Visible', value: '1' },
    { label: 'Hidden / Moderated', value: '0' }
  ];

  const columns = [
    {
      header: 'Review ID',
      accessor: 'id',
      sortable: true,
      render: (r) => (
        <span className="font-mono font-bold text-slate-500 text-xs">
          #{r.id}
        </span>
      )
    },
    {
      header: 'Listing',
      accessor: 'property_title',
      render: (r) => (
        <div className="max-w-[200px]">
          <p className="text-xs font-semibold text-slate-900 truncate" title={r.property_title}>
            {r.property_title}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Listing #{r.property_id}</p>
        </div>
      )
    },
    {
      header: 'Traveler',
      accessor: 'reviewer_first_name',
      render: (r) => (
        <div className="flex items-center gap-2 max-w-[160px]">
          {r.reviewer_avatar_url ? (
            <img
              src={r.reviewer_avatar_url}
              alt={r.reviewer_first_name}
              className="w-7 h-7 rounded-full object-cover shrink-0"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
              {r.reviewer_first_name?.[0] || 'U'}
            </div>
          )}
          <div className="truncate">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {r.reviewer_first_name} {r.reviewer_last_name}
            </p>
            <p className="text-[10px] text-slate-400 truncate">User #{r.reviewer_id}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Rating',
      accessor: 'overall_rating',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-1 font-bold text-slate-900 text-xs">
          <FiStar className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span>{Number(r.overall_rating || 0).toFixed(1)}</span>
        </div>
      )
    },
    {
      header: 'Feedback Excerpt',
      accessor: 'review_text',
      render: (r) => (
        <div className="max-w-[260px]">
          <p className="text-xs text-slate-700 line-clamp-2 italic">
            "{r.review_text}"
          </p>
          {r.host_response && (
            <p className="text-[10px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
              <FiMessageSquare className="w-3 h-3" /> Host responded
            </p>
          )}
        </div>
      )
    },
    {
      header: 'Status',
      accessor: 'status_flag',
      render: (r) => (
        <Badge variant={r.status_flag === 1 ? 'success' : 'danger'}>
          {r.status_flag === 1 ? 'Visible' : 'Hidden'}
        </Badge>
      )
    },
    {
      header: 'Submitted',
      accessor: 'created_at',
      sortable: true,
      render: (r) => (
        <span className="text-xs text-slate-500 whitespace-nowrap">
          {formatDate(r.created_at)}
        </span>
      )
    },
    {
      header: 'Actions',
      accessor: 'actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedReview(r)}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Details
          </button>

          {r.status_flag === 1 ? (
            <button
              onClick={() => handleOpenConfirmModal(r, 0)}
              title="Hide this review"
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            >
              <FiEyeOff className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => handleOpenConfirmModal(r, 1)}
              title="Restore this review"
              className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
            >
              <FiEye className="w-4 h-4" />
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Review Moderation & Trust
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Monitor traveler testimonials, audit 6-category rating breakdowns, and manage flagged reviews.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={reviews}
        total={totalCount}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={setLimit}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search by property, reviewer, feedback content..."
        filterOptions={filterOptions}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        loading={loading}
        emptyTitle="No reviews found"
        emptyDescription="No customer reviews match your search or filter settings."
      />

      {/* Review Details Modal */}
      <Modal
        isOpen={!!selectedReview}
        onClose={() => setSelectedReview(null)}
        title={`Review Audit #${selectedReview?.id}`}
        subtitle={`Submitted on ${formatDate(selectedReview?.created_at)}`}
        maxWidth="max-w-2xl"
      >
        {selectedReview && (
          <div className="space-y-5">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Property Listing
              </h4>
              <p className="text-sm font-bold text-slate-900">{selectedReview.property_title}</p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                6-Category Rating Breakdown
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { label: 'Cleanliness', val: selectedReview.cleanliness_rating },
                  { label: 'Accuracy', val: selectedReview.accuracy_rating },
                  { label: 'Communication', val: selectedReview.communication_rating },
                  { label: 'Location', val: selectedReview.location_rating },
                  { label: 'Check-in', val: selectedReview.check_in_rating },
                  { label: 'Value for Money', val: selectedReview.value_rating }
                ].map((item, idx) => (
                  <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl">
                    <span className="text-[11px] text-slate-500 block">{item.label}</span>
                    <span className="text-sm font-bold text-slate-900">{item.val || '5'} ★</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Traveler Comment
              </h4>
              <p className="text-sm text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
                "{selectedReview.review_text}"
              </p>
            </div>

            {selectedReview.host_response && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-1">
                  Host Response
                </h4>
                <p className="text-sm text-slate-700 bg-rose-50/50 p-4 rounded-xl border border-rose-100">
                  "{selectedReview.host_response}"
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Moderation Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, review: null, targetStatus: null })}
        onConfirm={handleConfirmStatusToggle}
        loading={actionLoading}
        title={confirmModal.targetStatus === 0 ? 'Hide Review from Listing' : 'Restore Review to Listing'}
        message={`Are you sure you want to ${
          confirmModal.targetStatus === 0 ? 'hide' : 'restore'
        } Review #${confirmModal.review?.id}? ${
          confirmModal.targetStatus === 0
            ? 'This review will be removed from public display and property ratings will automatically recalculate.'
            : 'This review will be reinstated and visible to all travelers.'
        }`}
        confirmText={confirmModal.targetStatus === 0 ? 'Hide Review' : 'Restore Review'}
        danger={confirmModal.targetStatus === 0}
      />
    </div>
  );
}
