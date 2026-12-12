import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { hostService } from '../../services/host.service';
import { useAuth } from '../../contexts/AuthContext';
import HostNav from '../../components/host/HostNav';
import CalendarView from '../../components/host/CalendarView';

export default function HostCalendar() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [properties, setProperties] = useState([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [calendarData, setCalendarData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Load host properties list first
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
      return;
    }

    const fetchProperties = async () => {
      try {
        const list = await hostService.getMyListings();
        setProperties(list || []);

        const queryPropId = searchParams.get('propertyId');
        if (queryPropId && list.some((p) => Number(p.id) === Number(queryPropId))) {
          setSelectedPropertyId(Number(queryPropId));
        } else if (list && list.length > 0) {
          setSelectedPropertyId(Number(list[0].id));
        }
      } catch (err) {
        console.error('Failed to load listings for calendar:', err);
        toast.error('Failed to load properties');
      }
    };

    if (user) {
      fetchProperties();
    }
  }, [user, authLoading, searchParams, navigate]);

  // Load calendar data whenever selectedPropertyId changes
  const fetchCalendar = useCallback(async () => {
    if (!selectedPropertyId) return;

    try {
      setLoading(true);
      const data = await hostService.getCalendar(selectedPropertyId);
      setCalendarData(data);
    } catch (err) {
      console.error('Failed to load calendar data:', err);
      toast.error('Failed to load calendar details');
    } finally {
      setLoading(false);
    }
  }, [selectedPropertyId]);

  useEffect(() => {
    fetchCalendar();
  }, [fetchCalendar]);

  const handlePropertyChange = (e) => {
    const newId = Number(e.target.value);
    setSelectedPropertyId(newId);
    setSearchParams({ propertyId: newId });
  };

  const handleSaveOverride = async ({ date, is_available, custom_price }) => {
    setActionLoading(true);
    try {
      await hostService.setCalendarOverride(selectedPropertyId, {
        date,
        is_available,
        custom_price
      });
      toast.success('Calendar updated!');
      await fetchCalendar();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to update date');
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  const handleBatchOverride = async ({ dates, is_available, custom_price }) => {
    setActionLoading(true);
    try {
      await hostService.setBatchCalendarOverride(selectedPropertyId, {
        dates,
        is_available,
        custom_price
      });
      toast.success(`Updated ${dates.length} dates!`);
      await fetchCalendar();
    } catch (err) {
      toast.error('Failed to update dates');
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/40">
      <HostNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Calendar & Pricing
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Manage day-to-day guest availability and custom nightly rates.
            </p>
          </div>

          {/* Property Switcher */}
          {properties.length > 0 && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <label htmlFor="listing-select" className="text-xs font-semibold text-gray-500 whitespace-nowrap">
                Listing:
              </label>
              <select
                id="listing-select"
                value={selectedPropertyId || ''}
                onChange={handlePropertyChange}
                className="bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-black shadow-xs"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Calendar View Component */}
        {loading ? (
          <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-xs animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4" />
            <div className="h-96 bg-gray-100 rounded-2xl" />
          </div>
        ) : calendarData?.property ? (
          <CalendarView
            property={calendarData.property}
            overrides={calendarData.overrides}
            bookings={calendarData.bookings}
            onSaveOverride={handleSaveOverride}
            onBatchOverride={handleBatchOverride}
            actionLoading={actionLoading}
          />
        ) : (
          <div className="bg-white border border-gray-200 rounded-3xl p-12 text-center text-gray-500">
            No listing selected or no listings found in your host account.
          </div>
        )}
      </main>
    </div>
  );
}
