import React from 'react';
import { Link } from 'react-router-dom';
import { FiAlertCircle, FiArrowLeft } from 'react-icons/fi';

export default function NotFound404() {
  return (
    <div className="py-20 flex flex-col items-center justify-center text-center p-6">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 mb-4">
        <FiAlertCircle className="w-7 h-7" />
      </div>

      <h1 className="text-2xl font-bold text-slate-900">404 — Page Not Found</h1>
      <p className="text-slate-500 text-sm max-w-sm mt-1">
        The administrative view or resource you requested does not exist.
      </p>

      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
      >
        <FiArrowLeft className="w-4 h-4" />
        <span>Back to Dashboard</span>
      </Link>
    </div>
  );
}
