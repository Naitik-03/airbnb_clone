import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import {
  FiGrid,
  FiUsers,
  FiHome,
  FiCalendar,
  FiStar,
  FiLayers,
  FiFeather,
  FiCreditCard,
  FiBarChart2,
  FiFileText,
  FiSettings,
  FiLogOut,
  FiShield,
  FiX
} from 'react-icons/fi';

const navSections = [
  {
    title: 'Overview',
    items: [{ to: '/', label: 'Dashboard', icon: FiGrid, end: true }]
  },
  {
    title: 'Operations',
    items: [
      { to: '/users', label: 'Users & Hosts', icon: FiUsers },
      { to: '/listings', label: 'Listings', icon: FiHome },
      { to: '/bookings', label: 'Bookings', icon: FiCalendar },
      { to: '/reviews', label: 'Reviews', icon: FiStar }
    ]
  },
  {
    title: 'Catalog',
    items: [
      { to: '/categories', label: 'Categories', icon: FiLayers },
      { to: '/amenities', label: 'Amenities', icon: FiFeather }
    ]
  },
  {
    title: 'Finance & BI',
    items: [
      { to: '/payments', label: 'Payment Tracking', icon: FiCreditCard },
      { to: '/reports', label: 'Reports & Analytics', icon: FiBarChart2 }
    ]
  },
  {
    title: 'System',
    items: [
      { to: '/content', label: 'Content & CMS', icon: FiFileText },
      { to: '/settings', label: 'Settings', icon: FiSettings }
    ]
  }
];

export default function Sidebar({ isOpen, onClose }) {
  const { adminUser, logout } = useAdminAuth();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 z-40 lg:hidden backdrop-blur-xs"
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 bg-slate-950 text-slate-300 z-50 flex flex-col border-r border-slate-800/80 transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-600 to-rose-400 flex items-center justify-center text-white shadow-md shadow-rose-950">
              <FiShield className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-sm tracking-tight">Airbnb Admin</div>
              <div className="text-[10px] text-rose-400 font-semibold uppercase tracking-wider">
                Operations
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
          {navSections.map((section, sIdx) => (
            <div key={sIdx}>
              <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {section.title}
              </div>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => onClose && onClose()}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                          isActive
                            ? 'bg-rose-500 text-white shadow-md shadow-rose-950/40'
                            : 'text-slate-400 hover:text-white hover:bg-slate-900'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Admin User Footer */}
        <div className="p-4 border-t border-slate-800/80 shrink-0 bg-slate-950">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-white uppercase shrink-0">
                {adminUser?.first_name?.charAt(0) || 'A'}
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-semibold text-white truncate">
                  {adminUser?.first_name} {adminUser?.last_name}
                </div>
                <div className="text-[11px] text-slate-400 truncate">{adminUser?.email}</div>
              </div>
            </div>

            <button
              onClick={logout}
              title="Sign Out"
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-900 rounded-lg transition-colors cursor-pointer"
            >
              <FiLogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
