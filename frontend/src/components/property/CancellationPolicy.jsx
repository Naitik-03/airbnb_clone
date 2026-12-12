import React from 'react';
import { IoShieldCheckmarkOutline } from 'react-icons/io5';

export default function CancellationPolicy({ policy = 'moderate' }) {
  const policyDescriptions = {
    flexible: {
      title: 'Flexible cancellation policy',
      details: 'Full refund up to 1 day prior to arrival. If you cancel less than 24 hours before check-in, the first night is non-refundable.'
    },
    moderate: {
      title: 'Moderate cancellation policy',
      details: 'Full refund 5 days prior to arrival. If you cancel between 5 days and 24 hours before check-in, you get a 50% refund minus service fees.'
    },
    strict: {
      title: 'Strict cancellation policy',
      details: 'Full refund for cancellations made within 48 hours of booking, if the check-in date is at least 14 days away. 50% refund up to 7 days before check-in.'
    }
  };

  const current = policyDescriptions[policy] || policyDescriptions.moderate;

  return (
    <div className="py-8 border-b border-gray-200">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Cancellation policy</h2>
      <div className="flex items-start gap-3 max-w-xl">
        <IoShieldCheckmarkOutline className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="text-base font-semibold text-gray-900 capitalize">{current.title}</h3>
          <p className="text-sm text-gray-600 mt-1 leading-relaxed">{current.details}</p>
        </div>
      </div>
    </div>
  );
}
