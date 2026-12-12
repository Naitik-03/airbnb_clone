import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  FiPlus,
  FiEdit2,
  FiFeather
} from 'react-icons/fi';
import adminService from '../../services/admin.service';
import DataTable from '../../components/common/DataTable';
import ConfirmModal from '../../components/common/ConfirmModal';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import { AMENITY_TYPES } from '../../utils/constants';

export default function AmenityManagement() {
  const [amenities, setAmenities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('');

  // Add / Edit Modal state
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'add',
    amenity: null,
    formData: {
      name: '',
      icon_name: '',
      category_group: 'Bathroom',
      status_flag: 1
    }
  });
  const [formLoading, setFormLoading] = useState(false);

  // Status toggle confirmation
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    amenity: null,
    targetStatus: null
  });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchAmenities = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getAmenities();
      const list = res.data?.amenities || res.data || res.amenities || res || [];
      setAmenities(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Failed to load amenities:', err);
      toast.error('Failed to load amenity directory');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAmenities();
  }, [fetchAmenities]);

  const handleOpenAddModal = () => {
    setModalState({
      isOpen: true,
      mode: 'add',
      amenity: null,
      formData: {
        name: '',
        icon_name: '',
        category_group: 'Bathroom',
        status_flag: 1
      }
    });
  };

  const handleOpenEditModal = (a) => {
    setModalState({
      isOpen: true,
      mode: 'edit',
      amenity: a,
      formData: {
        name: a.name,
        icon_name: a.icon_name || '',
        category_group: a.category_group || 'Bathroom',
        status_flag: a.status_flag
      }
    });
  };

  const handleSaveAmenity = async (e) => {
    e.preventDefault();
    const { mode, amenity, formData } = modalState;

    if (!formData.name.trim()) {
      toast.error('Amenity name is required');
      return;
    }

    setFormLoading(true);
    try {
      if (mode === 'add') {
        await adminService.createAmenity(formData);
        toast.success(`Amenity "${formData.name}" created`);
      } else {
        await adminService.updateAmenity(amenity.id, formData);
        toast.success(`Amenity "${formData.name}" updated`);
      }
      setModalState((prev) => ({ ...prev, isOpen: false }));
      fetchAmenities();
    } catch (err) {
      console.error('Failed to save amenity:', err);
      toast.error(err.response?.data?.message || 'Failed to save amenity');
    } finally {
      setFormLoading(false);
    }
  };

  const handleOpenStatusConfirm = (amenity, targetStatus) => {
    setConfirmModal({
      isOpen: true,
      amenity,
      targetStatus
    });
  };

  const handleConfirmStatusToggle = async () => {
    const { amenity, targetStatus } = confirmModal;
    if (!amenity) return;

    setActionLoading(true);
    try {
      await adminService.updateAmenity(amenity.id, {
        ...amenity,
        status_flag: targetStatus
      });
      toast.success(targetStatus === 1 ? 'Amenity activated' : 'Amenity deactivated');
      setConfirmModal({ isOpen: false, amenity: null, targetStatus: null });
      fetchAmenities();
    } catch (err) {
      console.error('Failed to update amenity status:', err);
      toast.error(err.response?.data?.message || 'Failed to update amenity');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredAmenities = amenities.filter((a) => {
    const matchesSearch =
      a.name?.toLowerCase().includes(search.toLowerCase()) ||
      a.category_group?.toLowerCase().includes(search.toLowerCase());
    const matchesGroup = !groupFilter || a.category_group === groupFilter;
    return matchesSearch && matchesGroup;
  });

  const filterOptions = [
    { label: 'All Groups', value: '' },
    ...AMENITY_TYPES.map((t) => ({ label: t, value: t }))
  ];

  const columns = [
    {
      header: 'Amenity',
      accessor: 'name',
      sortable: true,
      render: (a) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
            <FiFeather className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-xs sm:text-sm">{a.name}</p>
            {a.icon_name && (
              <p className="text-[10px] text-slate-400 font-mono">{a.icon_name}</p>
            )}
          </div>
        </div>
      )
    },
    {
      header: 'Category Group',
      accessor: 'category_group',
      sortable: true,
      render: (a) => (
        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
          {a.category_group || 'General'}
        </span>
      )
    },
    {
      header: 'Usage in Listings',
      accessor: 'properties_count',
      render: (a) => (
        <span className="text-xs text-slate-600 font-medium">
          {a.properties_count || 0} listings
        </span>
      )
    },
    {
      header: 'Status',
      accessor: 'status_flag',
      render: (a) => (
        <Badge variant={a.status_flag === 1 ? 'success' : 'default'}>
          {a.status_flag === 1 ? 'Active' : 'Disabled'}
        </Badge>
      )
    },
    {
      header: 'Actions',
      accessor: 'actions',
      render: (a) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenEditModal(a)}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title="Edit Amenity"
          >
            <FiEdit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleOpenStatusConfirm(a, a.status_flag === 1 ? 0 : 1)}
            className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
              a.status_flag === 1
                ? 'border-slate-200 text-slate-600 hover:bg-slate-100'
                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            {a.status_flag === 1 ? 'Disable' : 'Enable'}
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Amenity Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Standardize feature tags, safety equipment, and comfort conveniences across homes.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer self-start sm:self-auto"
        >
          <FiPlus className="w-4 h-4" />
          <span>Add New Amenity</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        data={filteredAmenities}
        total={filteredAmenities.length}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Filter amenities by title..."
        filterOptions={filterOptions}
        activeFilter={groupFilter}
        onFilterChange={setGroupFilter}
        loading={loading}
        emptyTitle="No amenities found"
        emptyDescription="No amenities match your current search and group filter."
      />

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalState.isOpen}
        onClose={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
        title={modalState.mode === 'add' ? 'Create New Amenity' : `Edit Amenity: ${modalState.amenity?.name}`}
        subtitle="Specify functional grouping and icon name."
      >
        <form onSubmit={handleSaveAmenity} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Amenity Name *
            </label>
            <input
              type="text"
              value={modalState.formData.name}
              onChange={(e) =>
                setModalState((prev) => ({
                  ...prev,
                  formData: { ...prev.formData, name: e.target.value }
                }))
              }
              placeholder="e.g. High-speed Wifi, Private Pool, Air Conditioning"
              required
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Category Group *
            </label>
            <select
              value={modalState.formData.category_group}
              onChange={(e) =>
                setModalState((prev) => ({
                  ...prev,
                  formData: { ...prev.formData, category_group: e.target.value }
                }))
              }
              required
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
            >
              {AMENITY_TYPES.map((grp) => (
                <option key={grp} value={grp}>
                  {grp}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Icon Identifier
            </label>
            <input
              type="text"
              value={modalState.formData.icon_name}
              onChange={(e) =>
                setModalState((prev) => ({
                  ...prev,
                  formData: { ...prev.formData, icon_name: e.target.value }
                }))
              }
              placeholder="e.g. wifi, pool, ac, kitchen"
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Initial Status
            </label>
            <select
              value={modalState.formData.status_flag}
              onChange={(e) =>
                setModalState((prev) => ({
                  ...prev,
                  formData: { ...prev.formData, status_flag: Number(e.target.value) }
                }))
              }
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
            >
              <option value={1}>Active</option>
              <option value={0}>Disabled</option>
            </select>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formLoading}
              className="px-5 py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl transition-all shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {formLoading ? 'Saving...' : modalState.mode === 'add' ? 'Create Amenity' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, amenity: null, targetStatus: null })}
        onConfirm={handleConfirmStatusToggle}
        loading={actionLoading}
        title={confirmModal.targetStatus === 0 ? 'Disable Amenity' : 'Activate Amenity'}
        message={`Are you sure you want to ${
          confirmModal.targetStatus === 0 ? 'disable' : 'activate'
        } "${confirmModal.amenity?.name}"?`}
        confirmText={confirmModal.targetStatus === 0 ? 'Disable' : 'Activate'}
        danger={confirmModal.targetStatus === 0}
      />
    </div>
  );
}
