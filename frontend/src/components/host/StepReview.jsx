import { FiMapPin, FiUsers, FiHome, FiCheck } from 'react-icons/fi';

const StepReview = ({ formData }) => {
  const coverImage =
    formData.images?.find((img) => img.is_cover)?.image_url ||
    formData.images?.[0]?.image_url ||
    'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80';

  const price = Number(formData.price_per_night) || 2500;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-airbnb-dark mb-2">
          Review your listing
        </h2>
        <p className="text-sm text-airbnb-light">
          Here's a preview of what guests will see. Make sure everything looks right before publishing.
        </p>
      </div>

      {/* Main Preview Card */}
      <div className="bg-white border border-airbnb-border rounded-3xl overflow-hidden shadow-airbnb-card">
        {/* Cover Photo */}
        <div className="relative aspect-video w-full bg-gray-100">
          <img
            src={coverImage}
            alt={formData.title || 'Property cover'}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs text-xs font-semibold px-3 py-1 rounded-full shadow-xs">
            {formData.property_type ? formData.property_type.toUpperCase() : 'HOUSE'}
          </div>
        </div>

        {/* Info Body */}
        <div className="p-6 space-y-4">
          <div>
            <h3 className="text-xl font-bold text-airbnb-dark">
              {formData.title || 'Untitled Property'}
            </h3>
            <p className="text-sm text-airbnb-light flex items-center gap-1.5 mt-1">
              <FiMapPin size={15} className="text-primary shrink-0" />
              <span>
                {[formData.address_line1, formData.city, formData.state, formData.country]
                  .filter(Boolean)
                  .join(', ')}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold text-airbnb-dark py-3 border-y border-airbnb-border">
            <span className="flex items-center gap-1.5">
              <FiUsers className="text-airbnb-light" /> {formData.max_guests || 1} guests
            </span>
            <span>·</span>
            <span className="flex items-center gap-1.5">
              <FiHome className="text-airbnb-light" /> {formData.bedrooms || 1} bedrooms ({formData.beds || 1} beds)
            </span>
            <span>·</span>
            <span>{formData.bathrooms || 1} bathrooms</span>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase text-airbnb-light mb-1">Description</h4>
            <p className="text-xs text-airbnb-dark leading-relaxed line-clamp-3">
              {formData.description || 'No description provided.'}
            </p>
          </div>

          {/* Pricing Row */}
          <div className="pt-2 flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-bold text-airbnb-dark">
                ₹{price.toLocaleString('en-IN')}
              </span>{' '}
              <span className="text-xs text-airbnb-light">/ night</span>
            </div>
            {formData.cancellation_policy && (
              <span className="text-xs bg-airbnb-surface px-2.5 py-1 rounded-full font-medium text-airbnb-dark capitalize">
                {formData.cancellation_policy} cancellation
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-3 text-xs text-green-800">
        <div className="w-6 h-6 rounded-full bg-green-600 text-white flex items-center justify-center shrink-0">
          <FiCheck size={14} />
        </div>
        <span>
          Your listing will go live immediately after submission. You can edit any details or snooze availability anytime from your host dashboard.
        </span>
      </div>
    </div>
  );
};

export default StepReview;
