import React from 'react';
import { IoTimeOutline, IoPeopleOutline, IoAlertCircleOutline } from 'react-icons/io5';

export default function HouseRules({ property, houseRules = [] }) {
  if (!property) return null;

  const formatTime = (timeStr) => {
    if (!timeStr) return '14:00';
    return timeStr.slice(0, 5);
  };

  return (
    <div className="py-8 border-b border-gray-200">
      <h2 className="text-xl font-bold text-gray-900 mb-6">House rules</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Check-in / Checkout */}
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-sm text-gray-800">
            <IoTimeOutline className="w-5 h-5 text-gray-700" />
            <span>Check-in after {formatTime(property.check_in_time)}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-800">
            <IoTimeOutline className="w-5 h-5 text-gray-700" />
            <span>Checkout before {formatTime(property.check_out_time)}</span>
          </div>
        </div>

        {/* Guest capacity */}
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-sm text-gray-800">
            <IoPeopleOutline className="w-5 h-5 text-gray-700" />
            <span>{property.max_guests} guests maximum</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-800">
            <IoAlertCircleOutline className="w-5 h-5 text-gray-700" />
            <span>No commercial photography without prior consent</span>
          </div>
        </div>

        {/* Additional rules */}
        <div className="space-y-2">
          {houseRules.length > 0 ? (
            houseRules.map((rule) => (
              <p key={rule.id} className="text-sm text-gray-700 flex items-start gap-2">
                <span className="text-gray-400">•</span>
                <span>{rule.rule_text}</span>
              </p>
            ))
          ) : (
            <>
              <p className="text-sm text-gray-700 flex items-start gap-2">
                <span className="text-gray-400">•</span>
                <span>No smoking inside the premises</span>
              </p>
              <p className="text-sm text-gray-700 flex items-start gap-2">
                <span className="text-gray-400">•</span>
                <span>Quiet hours between 10:00 pm and 8:00 am</span>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
