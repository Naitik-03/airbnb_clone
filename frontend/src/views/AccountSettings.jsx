import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/auth.service';
import toast from 'react-hot-toast';
import {
  FiUser,
  FiShield,
  FiCreditCard,
  FiEye,
  FiSliders,
  FiTrash2,
  FiCheckCircle,
} from 'react-icons/fi';

const AccountSettings = () => {
  const { user, refreshUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'personal' | 'security'
  const [isSaving, setIsSaving] = useState(false);

  // Personal form state
  const [personalForm, setPersonalForm] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    about: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    date_of_birth: '',
    gender: 'other',
  });

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  useEffect(() => {
    if (user) {
      setPersonalForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        phone: user.phone || '',
        about: user.about || '',
        address: user.address || '',
        city: user.city || '',
        state: user.state || '',
        country: user.country || 'India',
        date_of_birth: user.date_of_birth ? user.date_of_birth.substring(0, 10) : '',
        gender: user.gender || 'other',
      });
    }
  }, [user]);

  const handlePersonalSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await authService.updateProfile(personalForm);
      await refreshUser();
      toast.success('Personal info updated successfully!');
      setActiveTab('overview');
    } catch (err) {
      toast.error(err.message || 'Failed to update personal info.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error('New passwords do not match.');
      return;
    }

    setIsSaving(true);
    try {
      await authService.updatePassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      });
      toast.success('Password changed successfully!');
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
      setActiveTab('overview');
    } catch (err) {
      toast.error(err.message || 'Failed to update password.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      window.confirm(
        'Are you sure you want to deactivate your account? This action cannot be immediately undone.'
      )
    ) {
      try {
        await authService.deleteAccount();
        toast.success('Your account has been deactivated.');
        logout();
      } catch (err) {
        toast.error(err.message || 'Failed to deactivate account.');
      }
    }
  };

  const cards = [
    {
      id: 'personal',
      title: 'Personal info',
      description: 'Provide personal details and how we can reach you',
      icon: <FiUser size={30} className="text-primary" />,
      action: () => setActiveTab('personal'),
    },
    {
      id: 'security',
      title: 'Login & security',
      description: 'Update your password and secure your account',
      icon: <FiShield size={30} className="text-secondary" />,
      action: () => setActiveTab('security'),
    },
    {
      id: 'payments',
      title: 'Payments & payouts',
      description: 'Review payments, payouts, coupons, and cards',
      icon: <FiCreditCard size={30} className="text-airbnb-dark" />,
      action: () => toast('Payment settings configured for India (INR ₹).'),
    },
    {
      id: 'privacy',
      title: 'Privacy & sharing',
      description: 'Manage your personal data and sharing settings',
      icon: <FiEye size={30} className="text-airbnb-light" />,
      action: () => toast('Privacy settings are default secure.'),
    },
    {
      id: 'preferences',
      title: 'Global preferences',
      description: 'Default language: English (IN) · Currency: INR (₹) · Timezone: IST',
      icon: <FiSliders size={30} className="text-airbnb-dark" />,
      action: () => toast('Default set to Asia/Kolkata (UTC+05:30).'),
    },
  ];

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-semibold mb-2">Please log in</h2>
        <p className="text-airbnb-light">You need to be logged in to view your account settings.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-sm text-airbnb-light mb-6">
        <button
          onClick={() => setActiveTab('overview')}
          className={`hover:underline ${activeTab === 'overview' ? 'font-semibold text-airbnb-dark' : ''}`}
        >
          Account
        </button>
        {activeTab !== 'overview' && (
          <>
            <span>›</span>
            <span className="font-semibold text-airbnb-dark capitalize">
              {activeTab === 'personal' ? 'Personal info' : 'Login & security'}
            </span>
          </>
        )}
      </div>

      <h1 className="text-3xl font-bold text-airbnb-dark mb-2">Account</h1>
      <p className="text-airbnb-light mb-8">
        <span className="font-semibold text-airbnb-dark">{user.first_name} {user.last_name}</span>, {user.email} ·{' '}
        <span className="text-xs uppercase bg-airbnb-hover px-2 py-0.5 rounded font-mono">
          {user.role}
        </span>
      </p>

      {/* OVERVIEW CARDS GRID */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards.map((card) => (
              <div
                key={card.id}
                onClick={card.action}
                className="p-6 border border-airbnb-border rounded-2xl shadow-sm hover:shadow-airbnb transition-all cursor-pointer bg-white flex flex-col justify-between"
              >
                <div>
                  <div className="mb-4">{card.icon}</div>
                  <h3 className="text-lg font-semibold text-airbnb-dark mb-1">
                    {card.title}
                  </h3>
                  <p className="text-sm text-airbnb-light leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Account Deactivation Option */}
          <div className="mt-12 pt-6 border-t border-airbnb-border flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-airbnb-dark">Need to deactivate your account?</h4>
              <p className="text-xs text-airbnb-light">This will set your account to inactive (soft delete).</p>
            </div>
            <button
              onClick={handleDeleteAccount}
              className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1.5 py-2 px-3 rounded-lg border border-red-200 hover:bg-red-50 transition-colors"
            >
              <FiTrash2 size={14} /> Deactivate account
            </button>
          </div>
        </>
      )}

      {/* PERSONAL INFO FORM */}
      {activeTab === 'personal' && (
        <div className="max-w-2xl bg-white border border-airbnb-border rounded-2xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-semibold mb-6">Personal details</h2>

          <form onSubmit={handlePersonalSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  First name
                </label>
                <input
                  type="text"
                  required
                  value={personalForm.first_name}
                  onChange={(e) => setPersonalForm({ ...personalForm, first_name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  Last name
                </label>
                <input
                  type="text"
                  required
                  value={personalForm.last_name}
                  onChange={(e) => setPersonalForm({ ...personalForm, last_name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={personalForm.phone}
                onChange={(e) => setPersonalForm({ ...personalForm, phone: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
                placeholder="+91 98765 43210"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  Date of birth
                </label>
                <input
                  type="date"
                  value={personalForm.date_of_birth}
                  onChange={(e) => setPersonalForm({ ...personalForm, date_of_birth: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  Gender
                </label>
                <select
                  value={personalForm.gender}
                  onChange={(e) => setPersonalForm({ ...personalForm, gender: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark bg-white"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other / Prefer not to say</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                About you
              </label>
              <textarea
                rows={3}
                value={personalForm.about}
                onChange={(e) => setPersonalForm({ ...personalForm, about: e.target.value })}
                placeholder="Tell hosts or guests a little about yourself..."
                className="w-full px-4 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                Street Address
              </label>
              <input
                type="text"
                value={personalForm.address}
                onChange={(e) => setPersonalForm({ ...personalForm, address: e.target.value })}
                placeholder="Apartment, suite, street"
                className="w-full px-4 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={personalForm.city}
                  onChange={(e) => setPersonalForm({ ...personalForm, city: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  State
                </label>
                <input
                  type="text"
                  value={personalForm.state}
                  onChange={(e) => setPersonalForm({ ...personalForm, state: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                  Country
                </label>
                <input
                  type="text"
                  value={personalForm.country}
                  onChange={(e) => setPersonalForm({ ...personalForm, country: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
                />
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="px-5 py-2.5 border border-airbnb-border rounded-lg text-sm font-semibold hover:bg-airbnb-hover transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 bg-airbnb-dark text-white rounded-lg text-sm font-semibold hover:bg-black transition-colors disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SECURITY / PASSWORD FORM */}
      {activeTab === 'security' && (
        <div className="max-w-md bg-white border border-airbnb-border rounded-2xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-semibold mb-6">Change password</h2>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                Current password
              </label>
              <input
                type="password"
                required
                value={passwordForm.current_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                New password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={passwordForm.new_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-airbnb-light uppercase tracking-wider mb-1">
                Confirm new password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={passwordForm.confirm_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-airbnb-border text-sm focus:outline-none focus:border-airbnb-dark"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="px-5 py-2.5 border border-airbnb-border rounded-lg text-sm font-semibold hover:bg-airbnb-hover transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 bg-airbnb-dark text-white rounded-lg text-sm font-semibold hover:bg-black transition-colors disabled:opacity-50"
              >
                {isSaving ? 'Updating...' : 'Update password'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AccountSettings;
