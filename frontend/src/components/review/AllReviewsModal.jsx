import React, { useState, useMemo } from 'react';
import { IoClose, IoStar, IoSearchOutline, IoCloseCircleOutline } from 'react-icons/io5';
import ReviewCard from './ReviewCard';
import RatingBreakdown from './RatingBreakdown';

export default function AllReviewsModal({
  isOpen,
  onClose,
  reviews = [],
  avgRating = 4.95,
  totalReviews = 0,
  categoryScores = {}
}) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredReviews = useMemo(() => {
    if (!searchTerm.trim()) return reviews;
    const term = searchTerm.toLowerCase();
    return reviews.filter((r) => {
      const name = `${r.reviewer_first_name || ''} ${r.reviewer_last_name || ''}`.toLowerCase();
      const text = (r.review_text || '').toLowerCase();
      return name.includes(term) || text.includes(term);
    });
  }, [reviews, searchTerm]);

  if (!isOpen) return null;

  const ratingFormatted = parseFloat(avgRating || 4.95).toFixed(2);
  const displayTotal = totalReviews || reviews.length;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div
        className="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-700 -ml-2"
          >
            <IoClose className="w-5 h-5" />
          </button>
          <h2 className="text-base font-semibold text-gray-900">
            {displayTotal} {displayTotal === 1 ? 'review' : 'reviews'}
          </h2>
          <div className="w-9" /> {/* Spacer */}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
            {/* Left Column: Overall Rating & Breakdown */}
            <div className="md:col-span-5 space-y-6">
              <div className="flex items-center gap-3">
                <IoStar className="w-8 h-8 text-black fill-black" />
                <span className="text-3xl font-extrabold text-gray-900">{ratingFormatted}</span>
                <span className="text-gray-400 text-2xl font-light">·</span>
                <span className="text-xl font-semibold text-gray-800">
                  {displayTotal} {displayTotal === 1 ? 'review' : 'reviews'}
                </span>
              </div>

              <div className="pt-2">
                <RatingBreakdown categoryScores={categoryScores} />
              </div>
            </div>

            {/* Right Column: Search + Review List */}
            <div className="md:col-span-7 space-y-6">
              {/* Search input */}
              <div className="relative">
                <IoSearchOutline className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search reviews"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <IoCloseCircleOutline className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Review count indicator if searched */}
              {searchTerm && (
                <p className="text-xs text-gray-500 font-medium">
                  Found {filteredReviews.length} {filteredReviews.length === 1 ? 'result' : 'results'} for &ldquo;{searchTerm}&rdquo;
                </p>
              )}

              {/* Review items */}
              <div className="divide-y divide-gray-100 space-y-6">
                {filteredReviews.length > 0 ? (
                  filteredReviews.map((rev) => (
                    <div key={rev.id} className="pt-6 first:pt-0">
                      <ReviewCard review={rev} />
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-gray-500 text-sm">
                    No reviews match &ldquo;{searchTerm}&rdquo;
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
