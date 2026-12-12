import React from 'react';
import { Link } from 'react-router-dom';
import { FiCompass, FiHome } from 'react-icons/fi';

export default function NotFound404() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 rounded-3xl bg-gray-50 border border-gray-200 text-gray-400 flex items-center justify-center mb-6 shadow-xs">
        <FiCompass className="w-10 h-10 text-primary" />
      </div>

      <span className="text-xs font-mono font-bold text-primary uppercase tracking-widest bg-primary/10 px-3 py-1 rounded-full mb-3">
        Error 404
      </span>

      <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
        We can’t seem to find the page you’re looking for
      </h1>

      <p className="text-sm text-gray-500 max-w-md mx-auto mb-8 leading-relaxed">
        The link you followed may be broken, or the property or page may have been removed.
      </p>

      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-black hover:bg-gray-800 text-white px-6 py-3 rounded-2xl text-xs sm:text-sm font-semibold transition-all active:scale-95 shadow-md"
        >
          <FiHome className="w-4 h-4" />
          Go to Homepage
        </Link>
      </div>
    </div>
  );
}
