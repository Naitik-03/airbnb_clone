import React from 'react';

const CATEGORY_KEYS = [
  { key: 'cleanliness', label: 'Cleanliness', defaultScore: '4.9' },
  { key: 'accuracy', label: 'Accuracy', defaultScore: '5.0' },
  { key: 'communication', label: 'Communication', defaultScore: '4.9' },
  { key: 'location', label: 'Location', defaultScore: '4.8' },
  { key: 'check_in', label: 'Check-in', defaultScore: '5.0' },
  { key: 'value', label: 'Value', defaultScore: '4.9' }
];

export default function RatingBreakdown({ categoryScores = {} }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-3 w-full">
      {CATEGORY_KEYS.map((cat) => {
        const score = categoryScores[cat.key] || cat.defaultScore;
        const percent = Math.min(100, Math.max(0, (parseFloat(score) / 5) * 100));

        return (
          <div key={cat.key} className="flex items-center justify-between text-xs sm:text-sm">
            <span className="text-gray-700 font-normal">{cat.label}</span>
            <div className="flex items-center gap-3">
              <div className="w-24 sm:w-32 h-1 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-black rounded-full transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <span className="font-semibold text-xs text-gray-900 w-6 text-right">
                {score}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
