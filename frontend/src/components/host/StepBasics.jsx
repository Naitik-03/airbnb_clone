import { FiMinus, FiPlus } from 'react-icons/fi';

const StepperRow = ({ label, subtitle, value, onDecrement, onIncrement, minValue = 1 }) => {
  return (
    <div className="flex items-center justify-between py-5 border-b border-airbnb-border last:border-none">
      <div>
        <h4 className="font-semibold text-base text-airbnb-dark">{label}</h4>
        {subtitle && <p className="text-xs text-airbnb-light mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onDecrement}
          disabled={value <= minValue}
          className="w-8 h-8 rounded-full border border-airbnb-border flex items-center justify-center text-airbnb-dark hover:border-airbnb-dark transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <FiMinus size={14} />
        </button>

        <span className="w-6 text-center font-semibold text-sm text-airbnb-dark">
          {value}
        </span>

        <button
          type="button"
          onClick={onIncrement}
          className="w-8 h-8 rounded-full border border-airbnb-border flex items-center justify-center text-airbnb-dark hover:border-airbnb-dark transition-colors"
        >
          <FiPlus size={14} />
        </button>
      </div>
    </div>
  );
};

const StepBasics = ({ formData, updateFormData }) => {
  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-airbnb-dark mb-2">
          Share some basics about your place
        </h2>
        <p className="text-sm text-airbnb-light">
          You'll add more details later, like bed types and sleeping arrangements.
        </p>
      </div>

      <div className="bg-white border border-airbnb-border rounded-2xl p-6 shadow-xs">
        <StepperRow
          label="Guests"
          subtitle="Maximum number of guests allowed"
          value={formData.max_guests || 1}
          onDecrement={() => updateFormData({ max_guests: Math.max(1, (formData.max_guests || 1) - 1) })}
          onIncrement={() => updateFormData({ max_guests: (formData.max_guests || 1) + 1 })}
          minValue={1}
        />

        <StepperRow
          label="Bedrooms"
          subtitle="Number of dedicated bedrooms"
          value={formData.bedrooms || 1}
          onDecrement={() => updateFormData({ bedrooms: Math.max(1, (formData.bedrooms || 1) - 1) })}
          onIncrement={() => updateFormData({ bedrooms: (formData.bedrooms || 1) + 1 })}
          minValue={1}
        />

        <StepperRow
          label="Beds"
          subtitle="Total number of beds available"
          value={formData.beds || 1}
          onDecrement={() => updateFormData({ beds: Math.max(1, (formData.beds || 1) - 1) })}
          onIncrement={() => updateFormData({ beds: (formData.beds || 1) + 1 })}
          minValue={1}
        />

        <StepperRow
          label="Bathrooms"
          subtitle="Number of full or half bathrooms"
          value={formData.bathrooms || 1}
          onDecrement={() => updateFormData({ bathrooms: Math.max(1, (formData.bathrooms || 1) - 1) })}
          onIncrement={() => updateFormData({ bathrooms: (formData.bathrooms || 1) + 1 })}
          minValue={1}
        />
      </div>
    </div>
  );
};

export default StepBasics;
