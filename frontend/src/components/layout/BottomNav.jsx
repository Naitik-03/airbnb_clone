import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  FiSearch,
  FiHeart,
  FiUser
} from 'react-icons/fi';
import { FaAirbnb } from 'react-icons/fa';
import { IoChatbubbleOutline } from 'react-icons/io5';
import { useAuth } from '../../contexts/AuthContext';

export default function BottomNav({ unreadMessagesCount = 0 }) {
  const { user, isAuthenticated, openLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleProfileClick = (e) => {
    if (!isAuthenticated) {
      e.preventDefault();
      openLogin();
    }
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 py-2 px-6 flex items-center justify-between shadow-lg pb-safe">
      {/* 1. Explore / Search */}
      <NavLink
        to="/"
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 transition-colors ${
            isActive && location.pathname === '/'
              ? 'text-primary font-bold'
              : 'text-gray-500 hover:text-gray-900 font-medium'
          }`
        }
      >
        <FiSearch className="w-5 h-5" />
        <span className="text-[10px] tracking-tight">Explore</span>
      </NavLink>

      {/* 2. Wishlists */}
      <NavLink
        to="/wishlists"
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 transition-colors ${
            isActive
              ? 'text-primary font-bold'
              : 'text-gray-500 hover:text-gray-900 font-medium'
          }`
        }
      >
        <FiHeart className="w-5 h-5" />
        <span className="text-[10px] tracking-tight">Wishlists</span>
      </NavLink>

      {/* 3. Trips */}
      <NavLink
        to="/trips"
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 transition-colors ${
            isActive
              ? 'text-primary font-bold'
              : 'text-gray-500 hover:text-gray-900 font-medium'
          }`
        }
      >
        <FaAirbnb className="w-5 h-5" />
        <span className="text-[10px] tracking-tight">Trips</span>
      </NavLink>

      {/* 4. Messages / Inbox */}
      <NavLink
        to="/inbox"
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 transition-colors relative ${
            isActive
              ? 'text-primary font-bold'
              : 'text-gray-500 hover:text-gray-900 font-medium'
          }`
        }
      >
        <div className="relative">
          <IoChatbubbleOutline className="w-5 h-5" />
          {unreadMessagesCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-primary text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {unreadMessagesCount}
            </span>
          )}
        </div>
        <span className="text-[10px] tracking-tight">Inbox</span>
      </NavLink>

      {/* 5. Profile */}
      <NavLink
        to={isAuthenticated ? '/profile' : '#login'}
        onClick={handleProfileClick}
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 transition-colors ${
            isActive && isAuthenticated
              ? 'text-primary font-bold'
              : 'text-gray-500 hover:text-gray-900 font-medium'
          }`
        }
      >
        <FiUser className="w-5 h-5" />
        <span className="text-[10px] tracking-tight">
          {isAuthenticated ? 'Profile' : 'Log in'}
        </span>
      </NavLink>
    </nav>
  );
}
