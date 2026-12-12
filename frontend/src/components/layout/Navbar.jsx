import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { messageService } from '../../services/message.service';
import MobileSearchModal from '../search/MobileSearchModal';
import { FaAirbnb } from 'react-icons/fa';
import { FiSearch, FiGlobe, FiMenu } from 'react-icons/fi';
import { FaUserCircle } from 'react-icons/fa';

const Navbar = () => {
  const { user, isAuthenticated, openLogin, openSignup, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  // Fetch unread messages count
  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }

    const fetchUnread = async () => {
      try {
        const count = await messageService.getUnreadCount();
        setUnreadCount(count);
      } catch (err) {
        // quiet error
      }
    };

    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Close dropdown menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAirbnbYourHome = () => {
    if (!isAuthenticated) {
      openLogin();
    } else {
      navigate('/become-a-host');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-airbnb-border transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-1.5 text-primary">
            <FaAirbnb size={36} className="text-primary" />
            <span className="text-xl font-bold tracking-tight text-primary hidden sm:inline">
              airbnb
            </span>
          </Link>

          {/* Mobile Search Capsule */}
          <button
            onClick={() => setMobileSearchOpen(true)}
            className="md:hidden flex items-center gap-2.5 border border-airbnb-border rounded-full py-1.5 px-3 shadow-xs bg-white text-xs max-w-[200px] truncate"
          >
            <FiSearch className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <div className="text-left truncate">
              <p className="font-bold text-gray-900 truncate text-[11px]">Anywhere</p>
              <p className="text-[10px] text-airbnb-light truncate">Any week · Add guests</p>
            </div>
          </button>

          {/* Search Pill (Center - Desktop) */}
          <div
            onClick={() => navigate('/search')}
            className="hidden md:flex items-center border border-airbnb-border rounded-full py-2 px-4 shadow-sm hover:shadow-airbnb transition-shadow cursor-pointer text-sm font-medium"
          >
            <button className="px-3 border-r border-airbnb-border text-airbnb-dark font-semibold">
              Anywhere
            </button>
            <button className="px-3 border-r border-airbnb-border text-airbnb-dark font-semibold">
              Any week
            </button>
            <button className="pl-3 pr-2 text-airbnb-light">
              Add guests
            </button>
            <div className="bg-primary text-white p-2 rounded-full ml-2">
              <FiSearch size={13} />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            <button
              onClick={handleAirbnbYourHome}
              className="text-sm font-semibold text-airbnb-dark hover:bg-airbnb-hover py-2.5 px-3.5 rounded-full transition-colors hidden sm:block"
            >
              Airbnb your home
            </button>

            <button
              aria-label="Language & currency"
              className="p-2.5 rounded-full text-airbnb-dark hover:bg-airbnb-hover transition-colors hidden sm:block"
            >
              <FiGlobe size={18} />
            </button>

            {/* User Dropdown Pill */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="relative flex items-center gap-3 border border-airbnb-border rounded-full py-1.5 pl-3 pr-2 hover:shadow-airbnb transition-shadow cursor-pointer"
              >
                <FiMenu size={18} className="text-airbnb-dark" />
                {user?.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.first_name}
                    className="w-8 h-8 rounded-full object-cover border border-airbnb-border"
                  />
                ) : (
                  <FaUserCircle size={28} className="text-airbnb-light" />
                )}
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-primary rounded-full ring-2 ring-white" />
                )}
              </button>

              {/* Dropdown Menu */}
              {menuOpen && (
                <div className="absolute right-0 mt-3 w-64 bg-white rounded-xl shadow-airbnb-card border border-airbnb-border py-2 text-sm z-50 animate-fade-in">
                  {!isAuthenticated ? (
                    <>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          openSignup();
                        }}
                        className="w-full text-left px-4 py-3 font-semibold text-airbnb-dark hover:bg-airbnb-hover transition-colors"
                      >
                        Sign up
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          openLogin();
                        }}
                        className="w-full text-left px-4 py-2.5 text-airbnb-dark hover:bg-airbnb-hover transition-colors"
                      >
                        Log in
                      </button>
                      <div className="border-t border-airbnb-border my-1" />
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          openLogin();
                        }}
                        className="w-full text-left px-4 py-2.5 text-airbnb-dark hover:bg-airbnb-hover transition-colors"
                      >
                        Airbnb your home
                      </button>
                      <a
                        href="#help"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2.5 text-airbnb-dark hover:bg-airbnb-hover transition-colors"
                      >
                        Help Centre
                      </a>
                    </>
                  ) : (
                    <>
                      <div className="px-4 py-2 text-xs font-semibold text-airbnb-light uppercase tracking-wider">
                        {user.first_name} {user.last_name}
                      </div>
                      <Link
                        to="/trips"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2.5 text-airbnb-dark hover:bg-airbnb-hover transition-colors"
                      >
                        Trips
                      </Link>
                      <Link
                        to="/wishlists"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2.5 text-airbnb-dark hover:bg-airbnb-hover transition-colors"
                      >
                        Wishlists
                      </Link>
                      <Link
                        to="/inbox"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 text-airbnb-dark hover:bg-airbnb-hover transition-colors"
                      >
                        <span>Messages</span>
                        {unreadCount > 0 && (
                          <span className="bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">
                            {unreadCount}
                          </span>
                        )}
                      </Link>
                      <div className="border-t border-airbnb-border my-1" />
                      {user.role === 'host' ? (
                        <Link
                          to="/host/dashboard"
                          onClick={() => setMenuOpen(false)}
                          className="block px-4 py-2.5 text-airbnb-dark font-medium hover:bg-airbnb-hover transition-colors"
                        >
                          Host dashboard
                        </Link>
                      ) : (
                        <button
                          onClick={() => {
                            setMenuOpen(false);
                            navigate('/become-a-host');
                          }}
                          className="w-full text-left px-4 py-2.5 text-airbnb-dark hover:bg-airbnb-hover transition-colors"
                        >
                          Airbnb your home
                        </button>
                      )}
                      {user.role === 'admin' && (
                        <a
                          href="http://localhost:5174"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setMenuOpen(false)}
                          className="block px-4 py-2.5 text-primary font-semibold hover:bg-airbnb-hover transition-colors"
                        >
                          Admin Operations ↗
                        </a>
                      )}
                      <Link
                        to="/account-settings"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2.5 text-airbnb-dark hover:bg-airbnb-hover transition-colors"
                      >
                        Account settings
                      </Link>
                      <div className="border-t border-airbnb-border my-1" />
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          logout();
                        }}
                        className="w-full text-left px-4 py-2.5 text-airbnb-dark hover:bg-airbnb-hover transition-colors"
                      >
                        Log out
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full-screen Mobile Search Overlay */}
      <MobileSearchModal
        isOpen={mobileSearchOpen}
        onClose={() => setMobileSearchOpen(false)}
      />
    </header>
  );
};

export default Navbar;
