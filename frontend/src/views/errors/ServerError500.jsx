import React from 'react';
import { Link } from 'react-router-dom';
import { IoServerOutline, IoRefreshOutline } from 'react-icons/io5';

export default function ServerError500() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 rounded-3xl bg-amber-50 text-amber-600 flex items-center justify-center mb-6 shadow-xs">
        <IoServerOutline className="w-10 h-10" />
      </div>

      <span className="text-xs font-mono font-bold text-amber-600 uppercase tracking-widest bg-amber-100/60 px-3 py-1 rounded-full mb-3">
        Error 500 · Server Error
      </span>

      <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
        Internal Server Error
      </h1>

      <p className="text-sm text-gray-500 max-w-md mx-auto mb-8 leading-relaxed">
        Our servers encountered an unexpected condition while processing your request. Please try again shortly.
      </p>

      <div className="flex items-center gap-3">
        <button
          onClick={() => window.location.reload()}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl border border-gray-300 text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors shadow-2xs"
        >
          <IoRefreshOutline className="w-4 h-4" />
          Retry Request
        </button>

        <Link
          to="/"
          className="px-6 py-3 rounded-2xl bg-black hover:bg-gray-800 text-white text-xs sm:text-sm font-semibold transition-all active:scale-95 shadow-md"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
