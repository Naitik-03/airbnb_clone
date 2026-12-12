import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  FiSettings,
  FiDollarSign,
  FiMail,
  FiShield,
  FiSave
} from 'react-icons/fi';
import adminService from '../../services/admin.service';

export default function Settings() {
  const [activeGroup, setActiveGroup] = useState('general'); // 'general' | 'finance' | 'booking' | 'email'
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState(null);
  const [savingAll, setSavingAll] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getSettings();
      const list = res.data?.settings || res.data || res.settings || res || [];
      const map = {};
      (Array.isArray(list) ? list : []).forEach((s) => {
        map[s.setting_key] = {
          value: s.setting_value,
          group: s.setting_group || 'general',
          description: s.description,
          updated_at: s.updated_at
        };
      });
      setSettings(map);
    } catch (err) {
      console.error('Failed to load settings:', err);
      toast.error('Failed to load platform settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleInputChange = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        value
      }
    }));
  };

  const handleSaveSingle = async (key) => {
    try {
      setSavingKey(key);
      const val = settings[key]?.value;
      await adminService.updateSetting(key, val);
      toast.success(`Setting "${key}" updated successfully`);
      fetchSettings();
    } catch (err) {
      console.error(`Failed to save setting ${key}:`, err);
      toast.error(err.response?.data?.message || 'Failed to update setting');
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveAllInGroup = async (e) => {
    e.preventDefault();
    try {
      setSavingAll(true);
      const keysToSave = Object.keys(settings).filter(
        (k) => settings[k]?.group === activeGroup
      );

      for (const k of keysToSave) {
        await adminService.updateSetting(k, settings[k]?.value);
      }
      toast.success(`All ${activeGroup} settings updated successfully`);
      fetchSettings();
    } catch (err) {
      console.error('Failed to save group settings:', err);
      toast.error('Failed to save some settings');
    } finally {
      setSavingAll(false);
    }
  };

  const navItems = [
    { id: 'general', label: 'General & Localization', icon: FiSettings },
    { id: 'finance', label: 'Financial & Commission %', icon: FiDollarSign },
    { id: 'booking', label: 'Reservation Policies', icon: FiShield },
    { id: 'email', label: 'Email Notification Templates', icon: FiMail }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          System Configuration
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Configure platform commission take rate, GST hospitality taxes, and core operational defaults.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Navigation Tabs */}
        <div className="lg:col-span-1 bg-white border border-slate-200/80 rounded-2xl p-3 shadow-xs space-y-1 self-start">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveGroup(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeGroup === item.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Settings Form Area */}
        <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
          {loading ? (
            <div className="space-y-4 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-100 rounded-xl" />
              ))}
            </div>
          ) : (
            <form onSubmit={handleSaveAllInGroup} className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-base font-bold text-slate-900 capitalize">
                  {activeGroup} Settings
                </h3>

                <button
                  type="submit"
                  disabled={savingAll}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                >
                  <FiSave className="w-3.5 h-3.5" />
                  <span>{savingAll ? 'Saving...' : 'Save All Settings'}</span>
                </button>
              </div>

              {/* Group Fields */}
              <div className="space-y-5">
                {Object.keys(settings)
                  .filter((k) => settings[k]?.group === activeGroup)
                  .map((key) => {
                    const item = settings[key];
                    const isSavingThis = savingKey === key;
                    const isTextarea = item.value && item.value.length > 80;

                    return (
                      <div
                        key={key}
                        className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/80 transition-all focus-within:border-slate-900 focus-within:bg-white"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                          <label className="text-xs font-bold text-slate-800 uppercase font-mono tracking-wider">
                            {key}
                          </label>
                          <button
                            type="button"
                            onClick={() => handleSaveSingle(key)}
                            disabled={isSavingThis}
                            className="text-xs font-semibold text-rose-600 hover:text-rose-700 disabled:opacity-50 cursor-pointer self-start sm:self-auto"
                          >
                            {isSavingThis ? 'Saving...' : 'Save this field'}
                          </button>
                        </div>

                        {item.description && (
                          <p className="text-[11px] text-slate-400 mb-2">{item.description}</p>
                        )}

                        {isTextarea ? (
                          <textarea
                            rows={3}
                            value={item.value || ''}
                            onChange={(e) => handleInputChange(key, e.target.value)}
                            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                          />
                        ) : (
                          <input
                            type="text"
                            value={item.value || ''}
                            onChange={(e) => handleInputChange(key, e.target.value)}
                            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900"
                          />
                        )}
                      </div>
                    );
                  })}

                {Object.keys(settings).filter((k) => settings[k]?.group === activeGroup)
                  .length === 0 && (
                  <div className="py-12 text-center text-slate-400 text-sm">
                    No configurable parameters in this group.
                  </div>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
