import React from 'react';
import { FiMenu, FiExternalLink, FiClock } from 'react-icons/fi';
import Breadcrumbs from './Breadcrumbs';

export default function Navbar({ onMenuClick }) {
  const istTime = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(new Date());

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
        >
          <FiMenu className="w-5 h-5" />
        </button>

        <Breadcrumbs />
      </div>

      {/* Right: Actions, Environment, Customer App Link */}
      <div className="flex items-center gap-3">
        {/* IST Time Badge */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-full text-[11px] font-semibold text-slate-600">
          <FiClock className="w-3.5 h-3.5 text-slate-400" />
          <span>IST: {istTime}</span>
        </div>

        {/* Live System Badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200/80 rounded-full text-[11px] font-semibold text-emerald-700">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>MySQL 8 SP Live</span>
        </div>

        {/* Link to Guest / Host App */}
        <a
          href="http://localhost:5173"
          target="_blank"
          rel="noopener noreferrer"
          title="Open Customer-Facing Site in new tab"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <span>Customer Site</span>
          <FiExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </header>
  );
}
