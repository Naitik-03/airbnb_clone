import React from 'react';

export default function SkeletonCard() {
  return (
    <div className="flex flex-col gap-3 animate-pulse">
      {/* Image Skeleton */}
      <div className="aspect-square w-full rounded-2xl bg-gray-200 overflow-hidden relative" />

      {/* Text Lines */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="h-4 bg-gray-200 rounded-md w-3/5" />
          <div className="h-4 bg-gray-200 rounded-md w-1/8" />
        </div>
        <div className="h-3.5 bg-gray-200 rounded-md w-2/5" />
        <div className="h-3 bg-gray-200 rounded-md w-1/3" />
        <div className="h-4 bg-gray-200 rounded-md w-1/4 pt-1" />
      </div>
    </div>
  );
}
