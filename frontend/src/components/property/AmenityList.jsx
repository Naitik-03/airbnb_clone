import React, { useState } from 'react';
import {
  IoWifiOutline,
  IoCarOutline,
  IoTvOutline,
  IoFlameOutline,
  IoClose,
  IoWaterOutline,
  IoSnowOutline,
  IoBriefcaseOutline,
  IoCheckmarkCircleOutline
} from 'react-icons/io5';
import { TbToolsKitchen2, TbPool, TbBath, TbIroning3 } from 'react-icons/tb';

const AMENITY_ICONS = {
  wifi: <IoWifiOutline className="w-6 h-6 text-gray-700" />,
  kitchen: <TbToolsKitchen2 className="w-6 h-6 text-gray-700" />,
  'free-parking': <IoCarOutline className="w-6 h-6 text-gray-700" />,
  pool: <TbPool className="w-6 h-6 text-gray-700" />,
  tv: <IoTvOutline className="w-6 h-6 text-gray-700" />,
  'air-conditioning': <IoSnowOutline className="w-6 h-6 text-gray-700" />,
  'hot-tub': <TbBath className="w-6 h-6 text-gray-700" />,
  'dedicated-workspace': <IoBriefcaseOutline className="w-6 h-6 text-gray-700" />,
  'bbq-grill': <IoFlameOutline className="w-6 h-6 text-gray-700" />,
  waterfront: <IoWaterOutline className="w-6 h-6 text-gray-700" />
};

function getIcon(name = '') {
  const normalized = name.toLowerCase().replace(/\s+/g, '-');
  for (const [key, icon] of Object.entries(AMENITY_ICONS)) {
    if (normalized.includes(key)) return icon;
  }
  return <IoCheckmarkCircleOutline className="w-6 h-6 text-gray-700" />;
}

export default function AmenityList({ amenities = [] }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const previewAmenities = amenities.slice(0, 10);

  // Group by category group for modal
  const groupedAmenities = amenities.reduce((acc, curr) => {
    const group = curr.category_group || 'Amenities';
    if (!acc[group]) acc[group] = [];
    acc[group].push(curr);
    return acc;
  }, {});

  return (
    <div className="py-8 border-b border-gray-200">
      <h2 className="text-xl font-bold text-gray-900 mb-6">What this place offers</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
        {previewAmenities.map((amenity) => (
          <div key={amenity.id} className="flex items-center gap-4 text-gray-800 text-sm">
            {getIcon(amenity.name)}
            <span>{amenity.name}</span>
          </div>
        ))}
      </div>

      {amenities.length > 6 && (
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="mt-6 px-6 py-3 border border-black rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors"
        >
          Show all {amenities.length} amenities
        </button>
      )}

      {/* Full Amenities Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <IoClose className="w-5 h-5 text-gray-700" />
              </button>
              <h3 className="text-base font-bold text-gray-900">What this place offers</h3>
              <div className="w-8" />
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8 divide-y divide-gray-100">
              {Object.entries(groupedAmenities).map(([group, list]) => (
                <div key={group} className="pt-6 first:pt-0">
                  <h4 className="text-base font-bold text-gray-900 capitalize mb-4">
                    {group.replace('_', ' ')}
                  </h4>
                  <div className="space-y-4">
                    {list.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 text-gray-800 text-sm">
                        {getIcon(item.name)}
                        <span>{item.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
