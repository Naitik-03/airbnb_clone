import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { IoArrowBack, IoCheckmark } from 'react-icons/io5';
import toast from 'react-hot-toast';
import { propertyService } from '../../services/property.service';
import { hostService } from '../../services/host.service';
import { useAuth } from '../../contexts/AuthContext';
import HostNav from '../../components/host/HostNav';

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price_per_night: '',
    cleaning_fee: '',
    max_guests: 1,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    min_nights: 1,
    max_nights: 365,
    cancellation_policy: 'moderate',
    check_in_time: '14:00',
    check_out_time: '11:00'
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/');
      return;
    }

    const loadListing = async () => {
      try {
        setLoading(true);
        const data = await propertyService.getFullDetail(id);
        if (data) {
          setFormData({
            title: data.title || '',
            description: data.description || '',
            price_per_night: data.price_per_night || '',
            cleaning_fee: data.cleaning_fee || '0',
            max_guests: data.max_guests || 1,
            bedrooms: data.bedrooms || 1,
            beds: data.beds || 1,
            bathrooms: data.bathrooms || 1,
            min_nights: data.min_nights || 1,
            max_nights: data.max_nights || 365,
            cancellation_policy: data.cancellation_policy || 'moderate',
            check_in_time: String(data.check_in_time || '14:00').slice(0, 5),
            check_out_time: String(data.check_out_time || '11:00').slice(0, 5)
          });
        }
      } catch (err) {
        console.error('Failed to load listing for edit:', err);
        toast.error('Failed to load listing details');
        navigate('/host/listings');
      } finally {
        setLoading(false);
      }
    };

    if (user && id) {
      loadListing();
    }
  }, [user, authLoading, id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }

    setSaving(true);
    try {
      await hostService.updateListing(id, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        price_per_night: parseFloat(formData.price_per_night),
        cleaning_fee: parseFloat(formData.cleaning_fee || 0),
        max_guests: parseInt(formData.max_guests, 10),
        bedrooms: parseInt(formData.bedrooms, 10),
        beds: parseInt(formData.beds, 10),
        bathrooms: parseFloat(formData.bathrooms),
        min_nights: parseInt(formData.min_nights, 10),
        max_nights: parseInt(formData.max_nights, 10),
        cancellation_policy: formData.cancellation_policy,
        check_in_time: formData.check_in_time,
        check_out_time: formData.check_out_time
      });

      toast.success('Listing updated successfully!');
      navigate('/host/listings');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to update listing');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50/40">
        <div className="h-14 bg-white border-b border-gray-200" />
        <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
          <div className="h-8 bg-gray-200 rounded w-48 animate-pulse" />
          <div className="h-64 bg-white rounded-3xl border border-gray-200 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/40">
      <HostNav />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Top Back Link */}
        <Link
          to="/host/listings"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-600 hover:text-black transition-colors"
        >
          <IoArrowBack className="w-4 h-4" />
          <span>Back to listings</span>
        </Link>

        {/* Title */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Edit listing details
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Update pricing, house rules, and guest capacities.
          </p>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
              Listing Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-black font-medium"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
              Description
            </label>
            <textarea
              name="description"
              rows={5}
              value={formData.description}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-black font-normal resize-y leading-relaxed"
            />
          </div>

          {/* Pricing Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Price Per Night (₹)
              </label>
              <input
                type="number"
                name="price_per_night"
                min={500}
                step={50}
                value={formData.price_per_night}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-black font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Cleaning Fee (₹)
              </label>
              <input
                type="number"
                name="cleaning_fee"
                min={0}
                step={50}
                value={formData.cleaning_fee}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-black font-medium"
              />
            </div>
          </div>

          {/* Capacity Counts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Max Guests
              </label>
              <input
                type="number"
                name="max_guests"
                min={1}
                max={50}
                value={formData.max_guests}
                onChange={handleChange}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm text-center font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Bedrooms
              </label>
              <input
                type="number"
                name="bedrooms"
                min={1}
                max={50}
                value={formData.bedrooms}
                onChange={handleChange}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm text-center font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Beds
              </label>
              <input
                type="number"
                name="beds"
                min={1}
                max={50}
                value={formData.beds}
                onChange={handleChange}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm text-center font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Bathrooms
              </label>
              <input
                type="number"
                name="bathrooms"
                min={0.5}
                step={0.5}
                max={50}
                value={formData.bathrooms}
                onChange={handleChange}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm text-center font-bold"
              />
            </div>
          </div>

          {/* Check-in & Check-out times */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Check-in After
              </label>
              <input
                type="time"
                name="check_in_time"
                value={formData.check_in_time}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Check-out Before
              </label>
              <input
                type="time"
                name="check_out_time"
                value={formData.check_out_time}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-medium"
              />
            </div>
          </div>

          {/* Cancellation Policy */}
          <div className="pt-2">
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
              Cancellation Policy
            </label>
            <select
              name="cancellation_policy"
              value={formData.cancellation_policy}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-black font-medium bg-white"
            >
              <option value="flexible">Flexible (Full refund up to 1 day before arrival)</option>
              <option value="moderate">Moderate (Full refund up to 5 days before arrival)</option>
              <option value="strict">Strict (Full refund within 48 hours of booking)</option>
            </select>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-100">
            <Link
              to="/host/listings"
              className="px-5 py-3 border border-gray-300 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-black hover:bg-gray-800 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all active:scale-95 disabled:opacity-50 shadow-md"
            >
              <IoCheckmark className="w-5 h-5" />
              <span>{saving ? 'Saving changes...' : 'Save changes'}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
