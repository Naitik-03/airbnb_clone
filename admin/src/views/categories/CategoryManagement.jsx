import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  FiPlus,
  FiEdit2,
  FiImage
} from 'react-icons/fi';
import adminService from '../../services/admin.service';
import DataTable from '../../components/common/DataTable';
import ConfirmModal from '../../components/common/ConfirmModal';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';

export default function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Add / Edit Modal state
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'add',
    category: null,
    formData: {
      name: '',
      slug: '',
      icon_url: '',
      display_order: 0,
      status_flag: 1
    }
  });
  const [formLoading, setFormLoading] = useState(false);

  // Status toggle confirmation
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    category: null,
    targetStatus: null
  });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getCategories();
      const list = res.data?.categories || res.data || res.categories || res || [];
      setCategories(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Failed to load categories:', err);
      toast.error('Failed to load category taxonomy');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleOpenAddModal = () => {
    setModalState({
      isOpen: true,
      mode: 'add',
      category: null,
      formData: {
        name: '',
        slug: '',
        icon_url: '',
        display_order: categories.length + 1,
        status_flag: 1
      }
    });
  };

  const handleOpenEditModal = (cat) => {
    setModalState({
      isOpen: true,
      mode: 'edit',
      category: cat,
      formData: {
        name: cat.name,
        slug: cat.slug,
        icon_url: cat.icon_url || '',
        display_order: cat.display_order || 0,
        status_flag: cat.status_flag
      }
    });
  };

  const handleNameChange = (name) => {
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    setModalState((prev) => ({
      ...prev,
      formData: {
        ...prev.formData,
        name,
        slug: prev.mode === 'add' ? slug : prev.formData.slug
      }
    }));
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    const { mode, category, formData } = modalState;

    if (!formData.name.trim() || !formData.slug.trim()) {
      toast.error('Name and slug are required');
      return;
    }

    setFormLoading(true);
    try {
      if (mode === 'add') {
        await adminService.createCategory(formData);
        toast.success(`Category "${formData.name}" created`);
      } else {
        await adminService.updateCategory(category.id, formData);
        toast.success(`Category "${formData.name}" updated`);
      }
      setModalState((prev) => ({ ...prev, isOpen: false }));
      fetchCategories();
    } catch (err) {
      console.error('Failed to save category:', err);
      toast.error(err.response?.data?.message || 'Failed to save category');
    } finally {
      setFormLoading(false);
    }
  };

  const handleOpenStatusConfirm = (category, targetStatus) => {
    setConfirmModal({
      isOpen: true,
      category,
      targetStatus
    });
  };

  const handleConfirmStatusToggle = async () => {
    const { category, targetStatus } = confirmModal;
    if (!category) return;

    setActionLoading(true);
    try {
      await adminService.updateCategory(category.id, {
        ...category,
        status_flag: targetStatus
      });
      toast.success(targetStatus === 1 ? 'Category activated' : 'Category deactivated');
      setConfirmModal({ isOpen: false, category: null, targetStatus: null });
      fetchCategories();
    } catch (err) {
      console.error('Failed to toggle category status:', err);
      toast.error(err.response?.data?.message || 'Failed to update category');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredCategories = categories.filter((c) =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.slug?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      header: 'Icon',
      accessor: 'icon_url',
      render: (c) => (
        <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
          {c.icon_url ? (
            <img src={c.icon_url} alt={c.name} className="w-5 h-5 object-contain" />
          ) : (
            <FiImage className="w-4 h-4 text-slate-400" />
          )}
        </div>
      )
    },
    {
      header: 'Category Name',
      accessor: 'name',
      sortable: true,
      render: (c) => (
        <div>
          <p className="font-bold text-slate-900 text-xs sm:text-sm">{c.name}</p>
          <p className="text-[11px] text-slate-400 font-mono">/{c.slug}</p>
        </div>
      )
    },
    {
      header: 'Display Priority',
      accessor: 'display_order',
      sortable: true,
      render: (c) => (
        <span className="font-semibold text-slate-700 text-xs">
          Order #{c.display_order ?? 0}
        </span>
      )
    },
    {
      header: 'Listings Count',
      accessor: 'properties_count',
      render: (c) => (
        <span className="text-xs text-slate-600 font-medium">
          {c.properties_count || 0} listings
        </span>
      )
    },
    {
      header: 'Status',
      accessor: 'status_flag',
      render: (c) => (
        <Badge variant={c.status_flag === 1 ? 'success' : 'default'}>
          {c.status_flag === 1 ? 'Active' : 'Inactive'}
        </Badge>
      )
    },
    {
      header: 'Actions',
      accessor: 'actions',
      render: (c) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenEditModal(c)}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title="Edit Category"
          >
            <FiEdit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleOpenStatusConfirm(c, c.status_flag === 1 ? 0 : 1)}
            className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
              c.status_flag === 1
                ? 'border-slate-200 text-slate-600 hover:bg-slate-100'
                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            {c.status_flag === 1 ? 'Disable' : 'Enable'}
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
            Category Catalog
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage search tabs, icons, and visual curation taxonomy across India.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer self-start sm:self-auto"
        >
          <FiPlus className="w-4 h-4" />
          <span>Add New Category</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        data={filteredCategories}
        total={filteredCategories.length}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Filter categories by name or slug..."
        loading={loading}
        emptyTitle="No categories found"
        emptyDescription="No categories match your search term."
      />

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalState.isOpen}
        onClose={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
        title={modalState.mode === 'add' ? 'Create New Category' : `Edit Category: ${modalState.category?.name}`}
        subtitle="Configure title, URL slug, display sequence, and icon metadata."
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Category Name *
            </label>
            <input
              type="text"
              value={modalState.formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Amazing Pools, Beachfront, Villas"
              required
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              URL Slug *
            </label>
            <input
              type="text"
              value={modalState.formData.slug}
              onChange={(e) =>
                setModalState((prev) => ({
                  ...prev,
                  formData: { ...prev.formData, slug: e.target.value }
                }))
              }
              placeholder="e.g. amazing-pools"
              required
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Icon URL / Image URL
            </label>
            <input
              type="text"
              value={modalState.formData.icon_url}
              onChange={(e) =>
                setModalState((prev) => ({
                  ...prev,
                  formData: { ...prev.formData, icon_url: e.target.value }
                }))
              }
              placeholder="https://... or SVG icon identifier"
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Display Order
              </label>
              <input
                type="number"
                value={modalState.formData.display_order}
                onChange={(e) =>
                  setModalState((prev) => ({
                    ...prev,
                    formData: { ...prev.formData, display_order: Number(e.target.value) }
                  }))
                }
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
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
                <option value={0}>Inactive</option>
              </select>
            </div>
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
              {formLoading ? 'Saving...' : modalState.mode === 'add' ? 'Create Category' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, category: null, targetStatus: null })}
        onConfirm={handleConfirmStatusToggle}
        loading={actionLoading}
        title={confirmModal.targetStatus === 0 ? 'Deactivate Category' : 'Activate Category'}
        message={`Are you sure you want to ${
          confirmModal.targetStatus === 0 ? 'deactivate' : 'activate'
        } "${confirmModal.category?.name}"?`}
        confirmText={confirmModal.targetStatus === 0 ? 'Deactivate' : 'Activate'}
        danger={confirmModal.targetStatus === 0}
      />
    </div>
  );
}
