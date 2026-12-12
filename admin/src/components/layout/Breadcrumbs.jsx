import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { FiChevronRight, FiHome } from 'react-icons/fi';

const pathNameMap = {
  '': 'Dashboard',
  users: 'Users & Hosts',
  listings: 'Listings',
  bookings: 'Bookings',
  reviews: 'Reviews',
  categories: 'Categories',
  amenities: 'Amenities',
  payments: 'Payment Tracking',
  reports: 'Reports & Analytics',
  content: 'Content & CMS',
  settings: 'System Settings'
};

export default function Breadcrumbs() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  return (
    <nav className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
      <Link
        to="/"
        className="flex items-center gap-1 text-slate-500 hover:text-slate-800 transition-colors"
      >
        <FiHome className="w-3.5 h-3.5" />
        <span>Admin</span>
      </Link>

      {segments.map((seg, idx) => {
        const isLast = idx === segments.length - 1;
        const to = `/${segments.slice(0, idx + 1).join('/')}`;
        const name = pathNameMap[seg] || seg;

        return (
          <React.Fragment key={to}>
            <FiChevronRight className="w-3 h-3 text-slate-300 shrink-0" />
            {isLast ? (
              <span className="text-slate-900 font-semibold">{name}</span>
            ) : (
              <Link to={to} className="hover:text-slate-800 transition-colors">
                {name}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
