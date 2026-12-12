import React from 'react';

export default function PriceBreakdown({ breakdown }) {
  if (!breakdown) return null;

  const numNights = breakdown.num_nights || 1;
  const pricePerNight = Number(breakdown.price_per_night || 0).toLocaleString('en-IN');
  const basePrice = Number(breakdown.base_price || 0).toLocaleString('en-IN');
  const cleaningFee = Number(breakdown.cleaning_fee || 0).toLocaleString('en-IN');
  const serviceFee = Number(breakdown.service_fee || 0).toLocaleString('en-IN');
  const discountAmount = Number(breakdown.discount_amount || 0).toLocaleString('en-IN');
  const taxes = Number(breakdown.taxes || 0).toLocaleString('en-IN');
  const totalPrice = Number(breakdown.total_price || 0).toLocaleString('en-IN');

  return (
    <div className="space-y-3 pt-4 text-sm text-gray-700">
      {/* Base nights */}
      <div className="flex items-center justify-between">
        <span className="underline cursor-pointer">
          ₹{pricePerNight} × {numNights} {numNights === 1 ? 'night' : 'nights'}
        </span>
        <span>₹{basePrice}</span>
      </div>

      {/* Cleaning Fee */}
      {Number(breakdown.cleaning_fee) > 0 && (
        <div className="flex items-center justify-between">
          <span className="underline cursor-pointer">Cleaning fee</span>
          <span>₹{cleaningFee}</span>
        </div>
      )}

      {/* Airbnb service fee */}
      {Number(breakdown.service_fee) > 0 && (
        <div className="flex items-center justify-between">
          <span className="underline cursor-pointer">Airbnb service fee</span>
          <span>₹{serviceFee}</span>
        </div>
      )}

      {/* Discount */}
      {Number(breakdown.discount_amount) > 0 && (
        <div className="flex items-center justify-between text-green-700 font-medium">
          <span className="underline cursor-pointer">
            Discount ({breakdown.discount_percent}%)
          </span>
          <span>-₹{discountAmount}</span>
        </div>
      )}

      {/* Taxes */}
      {Number(breakdown.taxes) > 0 && (
        <div className="flex items-center justify-between">
          <span className="underline cursor-pointer">Taxes (18% GST)</span>
          <span>₹{taxes}</span>
        </div>
      )}

      {/* Total divider */}
      <div className="border-t border-gray-200 pt-3 flex items-center justify-between font-bold text-base text-gray-900">
        <span>Total before taxes</span>
        <span>₹{Number(breakdown.total_price - breakdown.taxes).toLocaleString('en-IN')}</span>
      </div>

      <div className="flex items-center justify-between font-extrabold text-lg text-gray-900">
        <span>Total after taxes</span>
        <span>₹{totalPrice}</span>
      </div>
    </div>
  );
}
