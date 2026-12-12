import React from 'react';

export default function SkeletonDetail() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 animate-pulse space-y-6">
      {/* Title & Share skeleton */}
      <div className="space-y-2">
        <div className="h-7 bg-gray-200 rounded-lg w-2/3" />
        <div className="h-4 bg-gray-200 rounded-md w-1/3" />
      </div>

      {/* 5-Photo Gallery Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 h-72 md:h-[420px] rounded-3xl overflow-hidden bg-gray-100 p-1">
        <div className="md:col-span-2 h-full bg-gray-200 rounded-2xl" />
        <div className="hidden md:grid grid-rows-2 gap-2 h-full">
          <div className="bg-gray-200 rounded-2xl" />
          <div className="bg-gray-200 rounded-2xl" />
        </div>
        <div className="hidden md:grid grid-rows-2 gap-2 h-full">
          <div className="bg-gray-200 rounded-2xl" />
          <div className="bg-gray-200 rounded-2xl" />
        </div>
      </div>

      {/* Main Content & Sticky Booking Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-6">
            <div className="space-y-2 w-3/4">
              <div className="h-5 bg-gray-200 rounded-md w-1/2" />
              <div className="h-4 bg-gray-200 rounded-md w-2/3" />
            </div>
            <div className="w-14 h-14 bg-gray-200 rounded-full" />
          </div>

          <div className="space-y-3 py-4 border-b border-gray-100">
            <div className="h-4 bg-gray-200 rounded-md w-full" />
            <div className="h-4 bg-gray-200 rounded-md w-5/6" />
            <div className="h-4 bg-gray-200 rounded-md w-4/6" />
          </div>

          <div className="space-y-3">
            <div className="h-5 bg-gray-200 rounded-md w-1/4" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-8 bg-gray-200 rounded-xl" />
              <div className="h-8 bg-gray-200 rounded-xl" />
              <div className="h-8 bg-gray-200 rounded-xl" />
              <div className="h-8 bg-gray-200 rounded-xl" />
            </div>
          </div>
        </div>

        {/* Right Reserve Card Skeleton */}
        <div className="h-96 bg-gray-200 rounded-3xl p-6 hidden lg:block" />
      </div>
    </div>
  );
}
