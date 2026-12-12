import { FiMapPin } from 'react-icons/fi';

const StepLocation = ({ formData, updateFormData }) => {
  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-airbnb-dark mb-2">
          Where's your place located?
        </h2>
        <p className="text-sm text-airbnb-light">
          Your address is only shared with guests after they make a reservation.
        </p>
      </div>

      <div className="bg-white border border-airbnb-border rounded-2xl p-6 shadow-xs space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-airbnb-light mb-1">
            Country / Region
          </label>
          <input
            type="text"
            required
            value={formData.country || 'India'}
            onChange={(e) => updateFormData({ country: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-airbnb-light mb-1">
            Street address (House / Flat / Building)
          </label>
          <input
            type="text"
            required
            placeholder="e.g. 124, Lotus Greens, Sector 45"
            value={formData.address_line1 || ''}
            onChange={(e) => updateFormData({ address_line1: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-airbnb-light mb-1">
            Apt, suite, landmark (optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Near Lake View Point"
            value={formData.address_line2 || ''}
            onChange={(e) => updateFormData({ address_line2: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-airbnb-light mb-1">
              City / District
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Lonavala or North Goa"
              value={formData.city || ''}
              onChange={(e) => updateFormData({ city: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-airbnb-light mb-1">
              State / Union Territory
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Maharashtra"
              value={formData.state || ''}
              onChange={(e) => updateFormData({ state: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-airbnb-light mb-1">
            PIN Code
          </label>
          <input
            type="text"
            required
            placeholder="e.g. 410401"
            value={formData.pincode || ''}
            onChange={(e) => updateFormData({ pincode: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
          />
        </div>
      </div>

      {/* Simulated Map Visual */}
      <div className="relative rounded-2xl overflow-hidden border border-airbnb-border bg-slate-100 p-8 flex flex-col items-center justify-center text-center min-h-[180px]">
        <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center shadow-lg mb-2 animate-bounce">
          <FiMapPin size={24} />
        </div>
        <p className="font-semibold text-sm text-airbnb-dark">
          {formData.city ? `${formData.city}, ${formData.state || ''} ${formData.country || 'India'}` : 'Pin on the map'}
        </p>
        <p className="text-xs text-airbnb-light mt-1">
          Guests will see the general area before booking and the exact pin after confirming.
        </p>
      </div>
    </div>
  );
};

export default StepLocation;
