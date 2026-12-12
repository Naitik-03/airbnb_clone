import { useState } from 'react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';

const standardRuleOptions = [
  'No smoking inside the premises',
  'No parties or loud events',
  'Quiet hours from 10:00 PM to 7:00 AM',
  'Pets allowed with prior approval',
  'Commercial photography allowed',
  'Suitable for infants under 2 years',
];

const cancellationPolicies = [
  {
    id: 'flexible',
    title: 'Flexible',
    description: 'Full refund 1 day prior to arrival. Most attractive to travelers.',
  },
  {
    id: 'moderate',
    title: 'Moderate (Recommended)',
    description: 'Full refund 5 days prior to arrival. Balanced protection.',
  },
  {
    id: 'strict',
    title: 'Strict',
    description: 'Full refund for cancellations made within 48 hours of booking if check-in is at least 14 days away.',
  },
];

const StepRules = ({ formData, updateFormData }) => {
  const currentRules = formData.house_rules || [];
  const [customRule, setCustomRule] = useState('');

  const toggleStandardRule = (rule) => {
    if (currentRules.includes(rule)) {
      updateFormData({ house_rules: currentRules.filter((r) => r !== rule) });
    } else {
      updateFormData({ house_rules: [...currentRules, rule] });
    }
  };

  const addCustomRule = (e) => {
    e.preventDefault();
    if (!customRule.trim()) return;
    updateFormData({ house_rules: [...currentRules, customRule.trim()] });
    setCustomRule('');
  };

  const removeRule = (rule) => {
    updateFormData({ house_rules: currentRules.filter((r) => r !== rule) });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-airbnb-dark mb-2">
          House rules &amp; policies
        </h2>
        <p className="text-sm text-airbnb-light">
          Set expectations for your guests to ensure a smooth, worry-free stay.
        </p>
      </div>

      {/* Check-in and Check-out Times */}
      <div className="bg-white border border-airbnb-border rounded-2xl p-6 shadow-xs space-y-4">
        <h3 className="font-semibold text-base text-airbnb-dark">Times &amp; Stay Duration</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-airbnb-light uppercase mb-1">
              Check-in after
            </label>
            <input
              type="time"
              value={formData.check_in_time ? formData.check_in_time.substring(0, 5) : '14:00'}
              onChange={(e) => updateFormData({ check_in_time: `${e.target.value}:00` })}
              className="w-full px-3 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-airbnb-light uppercase mb-1">
              Check-out before
            </label>
            <input
              type="time"
              value={formData.check_out_time ? formData.check_out_time.substring(0, 5) : '11:00'}
              onChange={(e) => updateFormData({ check_out_time: `${e.target.value}:00` })}
              className="w-full px-3 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-airbnb-light uppercase mb-1">
              Min nights
            </label>
            <input
              type="number"
              min={1}
              value={formData.min_nights || 1}
              onChange={(e) => updateFormData({ min_nights: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-airbnb-light uppercase mb-1">
              Max nights
            </label>
            <input
              type="number"
              min={1}
              value={formData.max_nights || 365}
              onChange={(e) => updateFormData({ max_nights: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
            />
          </div>
        </div>
      </div>

      {/* Cancellation Policy */}
      <div className="space-y-3">
        <h3 className="font-semibold text-base text-airbnb-dark">Cancellation policy</h3>
        <div className="space-y-3">
          {cancellationPolicies.map((pol) => {
            const isSelected = (formData.cancellation_policy || 'moderate') === pol.id;
            return (
              <div
                key={pol.id}
                onClick={() => updateFormData({ cancellation_policy: pol.id })}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  isSelected
                    ? 'border-airbnb-dark bg-airbnb-surface shadow-xs'
                    : 'border-airbnb-border hover:border-airbnb-dark bg-white'
                }`}
              >
                <div className="font-semibold text-sm text-airbnb-dark">{pol.title}</div>
                <div className="text-xs text-airbnb-light mt-0.5">{pol.description}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* House Rules */}
      <div className="bg-white border border-airbnb-border rounded-2xl p-6 shadow-xs space-y-4">
        <h3 className="font-semibold text-base text-airbnb-dark">Ground rules for guests</h3>

        <div className="space-y-2">
          {standardRuleOptions.map((rule, idx) => {
            const isChecked = currentRules.includes(rule);
            return (
              <label
                key={idx}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-airbnb-hover cursor-pointer text-sm"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleStandardRule(rule)}
                  className="rounded text-primary focus:ring-primary w-4 h-4"
                />
                <span className="text-airbnb-dark">{rule}</span>
              </label>
            );
          })}
        </div>

        {/* Custom Rule Input */}
        <form onSubmit={addCustomRule} className="flex gap-2 pt-2 border-t border-airbnb-border">
          <input
            type="text"
            placeholder="Add an additional house rule..."
            value={customRule}
            onChange={(e) => setCustomRule(e.target.value)}
            className="flex-1 px-4 py-2 border border-airbnb-border rounded-lg text-sm focus:outline-none focus:border-airbnb-dark"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-airbnb-surface border border-airbnb-border text-airbnb-dark rounded-lg text-sm font-semibold hover:bg-airbnb-hover"
          >
            Add rule
          </button>
        </form>

        {/* Current Active Rules List */}
        {currentRules.length > 0 && (
          <div className="pt-2">
            <span className="text-xs font-semibold text-airbnb-light block mb-2">Active rules ({currentRules.length}):</span>
            <div className="space-y-1.5">
              {currentRules.map((rule, idx) => (
                <div key={idx} className="flex items-center justify-between py-1 px-2.5 bg-airbnb-surface rounded-md text-xs">
                  <span>{rule}</span>
                  <button
                    type="button"
                    onClick={() => removeRule(rule)}
                    className="text-airbnb-light hover:text-red-500"
                  >
                    <FiTrash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StepRules;
