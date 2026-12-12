import React from 'react';

export default function SkeletonTable({ rows = 5, cols = 5 }) {
  return (
    <div className="w-full bg-white rounded-3xl border border-gray-200 overflow-hidden p-6 animate-pulse space-y-4">
      {/* Top search/filter bar skeleton */}
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-gray-100">
        <div className="h-10 bg-gray-200 rounded-xl w-64" />
        <div className="h-10 bg-gray-200 rounded-xl w-32" />
      </div>

      {/* Table rows */}
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="flex items-center gap-4 py-3 border-b border-gray-50">
            {Array.from({ length: cols }).map((_, cIdx) => (
              <div
                key={cIdx}
                className={`h-4 bg-gray-200 rounded-md ${
                  cIdx === 0 ? 'w-24' : cIdx === 1 ? 'w-48' : 'w-20'
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
