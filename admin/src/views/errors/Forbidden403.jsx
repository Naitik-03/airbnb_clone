import React from 'react';
import { Link } from 'react-router-dom';
import { FiShieldOff, FiArrowLeft } from 'react-icons/fi';

export default function Forbidden403() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center text-white">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-500 mb-6">
        <FiShieldOff className="w-8 h-8" />
      </div>

      <h1 className="text-3xl font-extrabold tracking-tight">403 — Access Forbidden</h1>
      <p className="text-slate-400 text-sm max-w-md mt-2">
        Your authenticated account does not possess platform administrator privileges. Please sign in with an administrator account.
      </p>

      <Link
        to="/login"
        className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-rose-950/50 transition-all cursor-pointer"
      >
        <FiArrowLeft className="w-4 h-4" />
        <span>Return to Admin Login</span>
      </Link>
    </div>
  );
}
