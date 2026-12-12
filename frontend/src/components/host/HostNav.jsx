import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  IoTodayOutline,
  IoCalendarOutline,
  IoHomeOutline,
  IoBookmarksOutline,
  IoCashOutline,
  IoAddOutline
} from 'react-icons/io5';

const NAV_ITEMS = [
  { path: '/host/dashboard', label: 'Today', icon: IoTodayOutline },
  { path: '/host/calendar', label: 'Calendar', icon: IoCalendarOutline },
  { path: '/host/listings', label: 'Listings', icon: IoHomeOutline },
  { path: '/host/reservations', label: 'Reservations', icon: IoBookmarksOutline },
  { path: '/host/earnings', label: 'Earnings', icon: IoCashOutline }
];

export default function HostNav({ pendingCount = 0 }) {
  return (
    <div className="border-b border-gray-200 bg-white sticky top-20 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 overflow-x-auto scrollbar-none">
          <nav className="flex items-center gap-1 sm:gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${
                      isActive
                        ? 'border-black text-black'
                        : 'border-transparent text-gray-500 hover:text-black hover:border-gray-200'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {item.path === '/host/reservations' && pendingCount > 0 && (
                    <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                      {pendingCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <Link
            to="/become-a-host"
            className="flex items-center gap-1.5 bg-black hover:bg-gray-800 text-white px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap active:scale-95 ml-4"
          >
            <IoAdd className="w-4 h-4" />
            <span className="hidden sm:inline">Create listing</span>
            <span className="sm:hidden">New</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
