import React from 'react';
import { IoStar } from 'react-icons/io5';

export default function ReviewCard({ review }) {
  if (!review) return null;

  const reviewerName = `${review.reviewer_first_name || 'Guest'} ${review.reviewer_last_name || ''}`.trim();
  const reviewerInitials = (review.reviewer_first_name?.[0] || 'G').toUpperCase();
  const formattedDate = review.created_at
    ? new Date(review.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
    : 'Recent';

  return (
    <div className="space-y-3">
      {/* Reviewer Header */}
      <div className="flex items-center gap-3">
        {review.reviewer_avatar_url ? (
          <img
            src={review.reviewer_avatar_url}
            alt={reviewerName}
            className="w-10 h-10 rounded-full object-cover border border-gray-200"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-sm border border-primary/20">
            {reviewerInitials}
          </div>
        )}

        <div>
          <h4 className="font-semibold text-sm text-gray-900">{reviewerName}</h4>
          <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
            <div className="flex items-center gap-0.5 text-black">
              <IoStar className="w-3 h-3 fill-black text-black" />
              <span className="font-semibold text-gray-800">{review.overall_rating}</span>
            </div>
            <span>·</span>
            <span>{formattedDate}</span>
          </div>
        </div>
      </div>

      {/* Review Text */}
      <p className="text-sm text-gray-700 leading-relaxed break-words">
        {review.review_text}
      </p>

      {/* Host Response */}
      {review.host_response && (
        <div className="bg-gray-50 border border-gray-100 rounded-xl p-3.5 mt-2 space-y-1">
          <p className="text-xs font-bold text-gray-900">Host response:</p>
          <p className="text-xs text-gray-600 leading-relaxed">{review.host_response}</p>
        </div>
      )}
    </div>
  );
}
