import React, { useState, useMemo } from 'react';
import { IoStar } from 'react-icons/io5';
import RatingBreakdown from '../review/RatingBreakdown';
import ReviewCard from '../review/ReviewCard';
import WriteReviewModal from '../review/WriteReviewModal';
import AllReviewsModal from '../review/AllReviewsModal';
import { useAuth } from '../../contexts/AuthContext';

export default function ReviewSection({
  propertyId,
  propertyTitle = 'Listing',
  reviews = [],
  avgRating = 4.95,
  totalReviews = 0,
  onReviewAdded
}) {
  const { user, openLogin } = useAuth();
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [isAllReviewsModalOpen, setIsAllReviewsModalOpen] = useState(false);

  const ratingFormatted = parseFloat(avgRating || 4.95).toFixed(2);
  const count = totalReviews || reviews.length;

  const categoryScores = useMemo(() => {
    if (!reviews || reviews.length === 0) {
      return {
        cleanliness: '4.9',
        accuracy: '5.0',
        communication: '4.9',
        location: '4.8',
        check_in: '5.0',
        value: '4.9'
      };
    }
    const sums = { cleanliness: 0, accuracy: 0, communication: 0, location: 0, check_in: 0, value: 0 };
    let c = 0;
    reviews.forEach((r) => {
      if (r.cleanliness_rating) {
        sums.cleanliness += Number(r.cleanliness_rating);
        sums.accuracy += Number(r.accuracy_rating || 5);
        sums.communication += Number(r.communication_rating || 5);
        sums.location += Number(r.location_rating || 5);
        sums.check_in += Number(r.check_in_rating || 5);
        sums.value += Number(r.value_rating || 5);
        c++;
      }
    });
    if (c === 0) {
      return {
        cleanliness: '4.9',
        accuracy: '5.0',
        communication: '4.9',
        location: '4.8',
        check_in: '5.0',
        value: '4.9'
      };
    }
    return {
      cleanliness: (sums.cleanliness / c).toFixed(1),
      accuracy: (sums.accuracy / c).toFixed(1),
      communication: (sums.communication / c).toFixed(1),
      location: (sums.location / c).toFixed(1),
      check_in: (sums.check_in / c).toFixed(1),
      value: (sums.value / c).toFixed(1)
    };
  }, [reviews]);

  const handleOpenWriteReview = () => {
    if (!user) {
      openLogin();
      return;
    }
    setIsWriteModalOpen(true);
  };

  // Display top 6 reviews
  const displayedReviews = reviews.slice(0, 6);

  return (
    <div className="py-8 border-b border-gray-200">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-2 text-2xl font-bold text-gray-900">
          <IoStar className="w-6 h-6 text-black fill-black" />
          <span>{ratingFormatted}</span>
          <span className="text-gray-400 font-normal">·</span>
          <span>
            {count} {count === 1 ? 'review' : 'reviews'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleOpenWriteReview}
          className="self-start sm:self-auto border border-gray-900 text-gray-900 hover:bg-gray-50 px-4 py-2 rounded-xl text-sm font-semibold transition-all active:scale-95"
        >
          Write a review
        </button>
      </div>

      {/* Category breakdown bars */}
      <div className="max-w-3xl mb-10">
        <RatingBreakdown categoryScores={categoryScores} />
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 mb-8">
        {displayedReviews.length > 0 ? (
          displayedReviews.map((rev) => (
            <ReviewCard key={rev.id} review={rev} />
          ))
        ) : (
          <p className="text-sm text-gray-500 italic col-span-2">
            No reviews yet. Be the first to leave a review after your stay!
          </p>
        )}
      </div>

      {/* Show All Reviews Button */}
      {reviews.length > 0 && (
        <button
          type="button"
          onClick={() => setIsAllReviewsModalOpen(true)}
          className="border border-gray-900 text-gray-900 hover:bg-gray-50 px-6 py-3 rounded-xl text-sm font-semibold transition-all active:scale-95"
        >
          Show all {count} reviews
        </button>
      )}

      {/* Modals */}
      <WriteReviewModal
        isOpen={isWriteModalOpen}
        onClose={() => setIsWriteModalOpen(false)}
        propertyId={propertyId}
        propertyTitle={propertyTitle}
        onSuccess={() => {
          if (onReviewAdded) onReviewAdded();
        }}
      />

      <AllReviewsModal
        isOpen={isAllReviewsModalOpen}
        onClose={() => setIsAllReviewsModalOpen(false)}
        reviews={reviews}
        avgRating={avgRating}
        totalReviews={totalReviews}
        categoryScores={categoryScores}
      />
    </div>
  );
}
