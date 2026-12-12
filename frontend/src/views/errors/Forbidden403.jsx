import React from 'react';
import { Link } from 'react-router-dom';
import { IoShieldOutline, IoArrowBackOutline } from 'react-icons/io5';

export default function Forbidden403() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 rounded-3xl bg-rose-50 text-rose-600 flex items-center justify-center mb-6 shadow-xs">
        <IoShieldOutline className="w-10 h-10" />
      </div>

      <span className="text-xs font-mono font-bold text-rose-600 uppercase tracking-widest bg-rose-100/60 px-3 py-1 rounded-full mb-3">
        Error 403 · Access Denied
      </span>

      <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
        Administrative Access Restricted
      </h1>

      <p className="text-sm text-gray-500 max-w-md mx-auto mb-8 leading-relaxed">
        You do not have administrative credentials or host permissions to access this protected area of the portal.
      </p>

      <Link
        to="/"
        className="inline-flex items-center gap-2 bg-black hover:bg-gray-800 text-white px-6 py-3 rounded-2xl text-xs sm:text-sm font-semibold transition-all active:scale-95 shadow-md"
      >
        <IoArrowBackOutline className="w-4 h-4" />
        Return to Safety
      </Link>
    </div>
  );
}
