import React, { useState } from 'react';
import { IoClose, IoStar } from 'react-icons/io5';
import toast from 'react-hot-toast';
import { reviewService } from '../../services/review.service';

const CATEGORIES = [
  { key: 'cleanliness', label: 'Cleanliness' },
  { key: 'accuracy', label: 'Accuracy' },
  { key: 'communication', label: 'Communication' },
  { key: 'location', label: 'Location' },
  { key: 'check_in', label: 'Check-in' },
  { key: 'value', label: 'Value' }
];

function StarPicker({ label, value, onChange }) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-xs sm:text-sm font-medium text-gray-800">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(star)}
            className="p-1 text-gray-300 hover:scale-110 transition-transform"
          >
            <IoStar
              className={`w-5 h-5 ${
                (hovered || value) >= star
                  ? 'text-primary fill-primary'
                  : 'text-gray-200 fill-gray-200'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function WriteReviewModal({
  isOpen,
  onClose,
  propertyId,
  propertyTitle = 'your stay',
  bookingId = null,
  onSuccess
}) {
  const [overallRating, setOverallRating] = useState(5);
  const [ratings, setRatings] = useState({
    cleanliness: 5,
    accuracy: 5,
    communication: 5,
    location: 5,
    check_in: 5,
    value: 5
  });
  const [reviewText, setReviewText] = useState('');
  const [privateFeedback, setPrivateFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reviewText.trim()) {
      toast.error('Please share some details about your experience.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        property_id: Number(propertyId),
        booking_id: bookingId || null,
        overall_rating: overallRating,
        cleanliness_rating: ratings.cleanliness,
        accuracy_rating: ratings.accuracy,
        communication_rating: ratings.communication,
        location_rating: ratings.location,
        check_in_rating: ratings.check_in,
        value_rating: ratings.value,
        review_text: reviewText.trim(),
        private_feedback: privateFeedback.trim() || null
      };

      const review = await reviewService.createReview(payload);
      toast.success('Thank you! Your review has been submitted.');
      if (onSuccess) onSuccess(review);
      onClose();
    } catch (err) {
      console.error('Review submission error:', err);
      toast.error(err.response?.data?.message || err.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="p-1 -ml-1 rounded-full hover:bg-gray-100"
          >
            <IoClose className="w-5 h-5 text-gray-700" />
          </button>
          <h2 className="text-base font-bold text-gray-900">Write a Review</h2>
          <div className="w-6" />
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900">How was your stay?</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Reviewing: <span className="font-semibold text-gray-800">{propertyTitle}</span>
            </p>
          </div>

          {/* Overall Rating Star Picker */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Overall Experience
            </span>
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setOverallRating(star)}
                  className="p-1 hover:scale-125 transition-transform"
                >
                  <IoStar
                    className={`w-7 h-7 ${
                      overallRating >= star ? 'text-primary fill-primary' : 'text-gray-200 fill-gray-200'
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="text-xs font-semibold text-gray-700">
              {overallRating === 5 ? 'Exceptional' : overallRating === 4 ? 'Very Good' : overallRating === 3 ? 'Average' : 'Needs Improvement'}
            </p>
          </div>

          {/* 6 Category Star Pickers */}
          <div className="space-y-1 divide-y divide-gray-100 border-t border-b border-gray-100 py-2">
            {CATEGORIES.map((cat) => (
              <StarPicker
                key={cat.key}
                label={cat.label}
                value={ratings[cat.key]}
                onChange={(val) => setRatings((prev) => ({ ...prev, [cat.key]: val }))}
              />
            ))}
          </div>

          {/* Public Review Text */}
          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              Public Review
            </label>
            <textarea
              rows={4}
              required
              placeholder="What made your stay memorable? Mention the host, amenities, view, or neighborhood..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="w-full text-sm border border-gray-300 rounded-xl p-3 focus:ring-1 focus:ring-black focus:border-black resize-none"
            />
          </div>

          {/* Private Host Feedback */}
          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              Private feedback to host (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Private tips, suggestions, or thank you notes only visible to the host..."
              value={privateFeedback}
              onChange={(e) => setPrivateFeedback(e.target.value)}
              className="w-full text-sm border border-gray-300 rounded-xl p-3 focus:ring-1 focus:ring-black focus:border-black resize-none"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-primary hover:bg-[#E00B41] disabled:opacity-50 text-white font-semibold text-sm rounded-xl transition-all shadow-md active:scale-98"
            >
              {submitting ? 'Submitting review...' : 'Submit review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
