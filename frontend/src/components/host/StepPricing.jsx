import { useState } from 'react';

const StepPricing = ({ formData, updateFormData }) => {
  const price = Number(formData.price_per_night) || 2500;
  const cleaningFee = Number(formData.cleaning_fee) || 0;
  const weeklyDiscount = Number(formData.weekly_discount) || 0;
  const serviceFeePercent = 14;

  const estimatedServiceFee = Math.round((price * serviceFeePercent) / 100);
  const guestTotalBeforeTaxes = price + cleaningFee + estimatedServiceFee;
  const hostPayoutEstimated = Math.round(price * 0.97); // 3% host fee

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-airbnb-dark mb-2">
          Now, set your price
        </h2>
        <p className="text-sm text-airbnb-light">
          You can change it anytime. Similar places around your area usually range from ₹2,000 to ₹18,000.
        </p>
      </div>

      {/* Big Nightly Price Input */}
      <div className="bg-white border-2 border-airbnb-border rounded-3xl p-8 text-center shadow-xs">
        <span className="text-xs uppercase font-bold tracking-wider text-airbnb-light">
          Base price per night
        </span>
        <div className="flex items-center justify-center gap-2 mt-4 mb-2">
          <span className="text-4xl font-bold text-airbnb-dark">₹</span>
          <input
            type="number"
            min={500}
            max={500000}
            step={100}
            required
            value={formData.price_per_night || ''}
            onChange={(e) => updateFormData({ price_per_night: e.target.value })}
            placeholder="2500"
            className="w-48 text-4xl font-bold text-airbnb-dark text-center border-b-2 border-airbnb-dark focus:outline-none"
          />
        </div>
        <p className="text-xs text-airbnb-light">Guest price before taxes: ~₹{guestTotalBeforeTaxes.toLocaleString('en-IN')}</p>
      </div>

      {/* Additional Fees & Discounts */}
      <div className="bg-white border border-airbnb-border rounded-2xl p-6 space-y-4 shadow-xs">
        <h3 className="font-semibold text-base text-airbnb-dark">Fees &amp; Discounts</h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-airbnb-light uppercase mb-1">
              Cleaning fee (₹)
            </label>
            <input
              type="number"
              min={0}
              step={50}
              placeholder="0"
              value={formData.cleaning_fee || ''}
              onChange={(e) => updateFormData({ cleaning_fee: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-airbnb-light uppercase mb-1">
              Weekly discount (%)
            </label>
            <input
              type="number"
              min={0}
              max={99}
              placeholder="10"
              value={formData.weekly_discount || ''}
              onChange={(e) => updateFormData({ weekly_discount: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-airbnb-light uppercase mb-1">
              Monthly discount (%)
            </label>
            <input
              type="number"
              min={0}
              max={99}
              placeholder="20"
              value={formData.monthly_discount || ''}
              onChange={(e) => updateFormData({ monthly_discount: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
            />
          </div>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="p-4 bg-airbnb-surface rounded-2xl border border-airbnb-border text-xs space-y-2 text-airbnb-light">
        <div className="flex justify-between font-semibold text-airbnb-dark text-sm">
          <span>You earn per night</span>
          <span className="text-green-600">~₹{hostPayoutEstimated.toLocaleString('en-IN')}</span>
        </div>
        <p>Your estimated take-home per night after Airbnb's standard 3% host service fee.</p>
      </div>
    </div>
  );
};

export default StepPricing;
