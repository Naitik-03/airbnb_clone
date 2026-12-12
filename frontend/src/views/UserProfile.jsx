import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { FaUserCircle, FaAward } from 'react-icons/fa';
import { FiCheck, FiShield } from 'react-icons/fi';

const UserProfile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      // If viewing own profile or passed :id
      const targetId = id || currentUser?.id;
      if (!targetId) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get(`/users/${targetId}`);
        setProfile(response.data?.user);
      } catch (err) {
        // Fallback to currentUser if same
        if (currentUser && currentUser.id === Number(targetId)) {
          setProfile(currentUser);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id, currentUser]);

  const formatJoinedDate = (dateString) => {
    if (!dateString) return 'Joined recently';
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        month: 'long',
        year: 'numeric',
      }).format(date);
    } catch (e) {
      return '2026';
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-airbnb-light">
        Loading profile...
      </div>
    );
  }

  const user = profile || currentUser;

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-2">User not found</h2>
        <p className="text-airbnb-light">This profile does not exist or has been removed.</p>
      </div>
    );
  }

  const isOwnProfile = currentUser && currentUser.id === user.id;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Left Col: User Card */}
        <div className="md:col-span-1">
          <div className="p-6 border border-airbnb-border rounded-3xl shadow-sm bg-white flex flex-col items-center text-center">
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.first_name}
                className="w-28 h-28 rounded-full object-cover shadow-sm mb-4"
              />
            ) : (
              <FaUserCircle size={112} className="text-airbnb-light mb-4" />
            )}

            <h2 className="text-2xl font-bold text-airbnb-dark">
              {user.first_name} {user.last_name}
            </h2>

            <p className="text-xs uppercase tracking-wider font-semibold text-airbnb-light mt-1">
              {user.role === 'host' ? 'Host' : user.role === 'admin' ? 'Administrator' : 'Guest'}
            </p>

            {user.is_superhost === 1 && (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-primary mt-2">
                <FaAward size={14} /> Superhost
              </div>
            )}

            <div className="w-full border-t border-airbnb-border my-6" />

            <div className="text-left w-full space-y-3 text-sm">
              <div className="flex items-center gap-2 text-airbnb-dark">
                <FiShield className="text-secondary" />
                <span>Identity verified</span>
              </div>
              <div className="text-xs text-airbnb-light">
                Joined in {formatJoinedDate(user.created_at)}
              </div>
            </div>

            {isOwnProfile && (
              <Link
                to="/account-settings"
                className="w-full mt-6 py-2.5 px-4 text-center text-sm font-semibold border border-airbnb-border rounded-xl hover:bg-airbnb-hover transition-colors"
              >
                Edit profile
              </Link>
            )}
          </div>
        </div>

        {/* Right Col: About & Details */}
        <div className="md:col-span-2 space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-airbnb-dark mb-4">
              About {user.first_name}
            </h1>
            <p className="text-base text-airbnb-light leading-relaxed whitespace-pre-line">
              {user.about || `${user.first_name} hasn't provided a bio yet.`}
            </p>
          </div>

          {/* Location info */}
          {(user.city || user.state || user.country) && (
            <div className="border-t border-airbnb-border pt-6">
              <h3 className="text-lg font-semibold text-airbnb-dark mb-2">Location</h3>
              <p className="text-sm text-airbnb-light">
                Lives in {[user.city, user.state, user.country].filter(Boolean).join(', ')}
              </p>
            </div>
          )}

          {/* Confirmed info */}
          <div className="border-t border-airbnb-border pt-6">
            <h3 className="text-lg font-semibold text-airbnb-dark mb-4">
              {user.first_name}'s confirmed information
            </h3>
            <ul className="space-y-2.5 text-sm text-airbnb-dark">
              <li className="flex items-center gap-2">
                <FiCheck className="text-green-600" /> Identity
              </li>
              <li className="flex items-center gap-2">
                <FiCheck className="text-green-600" /> Email address
              </li>
              {user.phone && (
                <li className="flex items-center gap-2">
                  <FiCheck className="text-green-600" /> Phone number
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
