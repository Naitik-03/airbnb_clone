import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  FiFileText,
  FiImage,
  FiPlus,
  FiEdit2,
  FiSave
} from 'react-icons/fi';
import adminService from '../../services/admin.service';
import DataTable from '../../components/common/DataTable';
import ConfirmModal from '../../components/common/ConfirmModal';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';

export default function ContentManagement() {
  const [activeTab, setActiveTab] = useState('pages'); // 'pages' | 'banners'

  // Static Pages State
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState(null);
  const [pageForm, setPageForm] = useState({ title: '', content: '' });
  const [pagesLoading, setPagesLoading] = useState(true);
  const [savingPage, setSavingPage] = useState(false);

  // Homepage Banners State
  const [banners, setBanners] = useState([]);
  const [bannersLoading, setBannersLoading] = useState(true);
  const [bannerModal, setBannerModal] = useState({
    isOpen: false,
    mode: 'add',
    banner: null,
    formData: {
      title: '',
      subtitle: '',
      image_url: '',
      link_url: '',
      display_order: 0,
      status_flag: 1
    }
  });
  const [bannerFormLoading, setBannerFormLoading] = useState(false);

  // Banner status toggle confirmation
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    banner: null,
    targetStatus: null
  });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchPages = useCallback(async () => {
    try {
      setPagesLoading(true);
      const res = await adminService.getPages();
      const list = res.data?.pages || res.data || res.pages || res || [];
      const arr = Array.isArray(list) ? list : [];
      setPages(arr);
      if (arr.length > 0 && !selectedPage) {
        setSelectedPage(arr[0]);
        setPageForm({ title: arr[0].title, content: arr[0].content });
      }
    } catch (err) {
      console.error('Failed to load static pages:', err);
      toast.error('Failed to load policy pages');
    } finally {
      setPagesLoading(false);
    }
  }, [selectedPage]);

  const fetchBanners = useCallback(async () => {
    try {
      setBannersLoading(true);
      const res = await adminService.getBanners();
      const list = res.data?.banners || res.data || res.banners || res || [];
      setBanners(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Failed to load banners:', err);
      toast.error('Failed to load promotion banners');
    } finally {
      setBannersLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPages();
    fetchBanners();
  }, [fetchPages, fetchBanners]);

  const handleSelectPage = (page) => {
    setSelectedPage(page);
    setPageForm({ title: page.title, content: page.content });
  };

  const handleSavePage = async (e) => {
    e.preventDefault();
    if (!selectedPage) return;
    try {
      setSavingPage(true);
      await adminService.updatePage(selectedPage.slug, pageForm);
      toast.success(`"${pageForm.title}" updated successfully`);
      fetchPages();
    } catch (err) {
      console.error('Failed to update page:', err);
      toast.error(err.response?.data?.message || 'Failed to save page');
    } finally {
      setSavingPage(false);
    }
  };

  const handleOpenAddBanner = () => {
    setBannerModal({
      isOpen: true,
      mode: 'add',
      banner: null,
      formData: {
        title: '',
        subtitle: '',
        image_url: '',
        link_url: '',
        display_order: banners.length + 1,
        status_flag: 1
      }
    });
  };

  const handleOpenEditBanner = (b) => {
    setBannerModal({
      isOpen: true,
      mode: 'edit',
      banner: b,
      formData: {
        title: b.title,
        subtitle: b.subtitle || '',
        image_url: b.image_url || '',
        link_url: b.link_url || '',
        display_order: b.display_order || 0,
        status_flag: b.status_flag
      }
    });
  };

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    const { mode, banner, formData } = bannerModal;

    if (!formData.title.trim() || !formData.image_url.trim()) {
      toast.error('Title and Image URL are required');
      return;
    }

    setBannerFormLoading(true);
    try {
      if (mode === 'add') {
        await adminService.createBanner(formData);
        toast.success(`Banner "${formData.title}" created`);
      } else {
        await adminService.updateBanner(banner.id, formData);
        toast.success(`Banner "${formData.title}" updated`);
      }
      setBannerModal((prev) => ({ ...prev, isOpen: false }));
      fetchBanners();
    } catch (err) {
      console.error('Failed to save banner:', err);
      toast.error(err.response?.data?.message || 'Failed to save banner');
    } finally {
      setBannerFormLoading(false);
    }
  };

  const handleOpenStatusConfirm = (banner, targetStatus) => {
    setConfirmModal({
      isOpen: true,
      banner,
      targetStatus
    });
  };

  const handleConfirmBannerStatus = async () => {
    const { banner, targetStatus } = confirmModal;
    if (!banner) return;

    setActionLoading(true);
    try {
      await adminService.toggleBanner(banner.id, targetStatus);
      toast.success(targetStatus === 1 ? 'Banner enabled' : 'Banner disabled');
      setConfirmModal({ isOpen: false, banner: null, targetStatus: null });
      fetchBanners();
    } catch (err) {
      console.error('Failed to toggle banner:', err);
      toast.error(err.response?.data?.message || 'Failed to toggle banner');
    } finally {
      setActionLoading(false);
    }
  };

  const bannerColumns = [
    {
      header: 'Preview',
      accessor: 'image_url',
      render: (b) => (
        <div className="w-16 h-10 rounded-lg bg-slate-100 overflow-hidden border border-slate-200 shrink-0">
          {b.image_url ? (
            <img src={b.image_url} alt={b.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400">
              <FiImage className="w-4 h-4" />
            </div>
          )}
        </div>
      )
    },
    {
      header: 'Campaign Title',
      accessor: 'title',
      render: (b) => (
        <div>
          <p className="font-bold text-slate-900 text-xs sm:text-sm">{b.title}</p>
          <p className="text-[11px] text-slate-500 truncate max-w-xs">{b.subtitle || '—'}</p>
        </div>
      )
    },
    {
      header: 'Destination Link',
      accessor: 'link_url',
      render: (b) => (
        <span className="text-xs text-slate-600 font-mono truncate max-w-[180px] block">
          {b.link_url || '/'}
        </span>
      )
    },
    {
      header: 'Order',
      accessor: 'display_order',
      render: (b) => <span className="font-semibold text-xs text-slate-700">#{b.display_order}</span>
    },
    {
      header: 'Status',
      accessor: 'status_flag',
      render: (b) => (
        <Badge variant={b.status_flag === 1 ? 'success' : 'default'}>
          {b.status_flag === 1 ? 'Live' : 'Hidden'}
        </Badge>
      )
    },
    {
      header: 'Actions',
      accessor: 'actions',
      render: (b) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenEditBanner(b)}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title="Edit Banner"
          >
            <FiEdit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleOpenStatusConfirm(b, b.status_flag === 1 ? 0 : 1)}
            className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
              b.status_flag === 1
                ? 'border-slate-200 text-slate-600 hover:bg-slate-100'
                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            {b.status_flag === 1 ? 'Disable' : 'Enable'}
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
            Content Management (CMS)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Author legal policy pages, safety standards, and curate homepage hero promotional ribbons.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-slate-200/80 p-1 rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('pages')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'pages'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FiFileText className="w-3.5 h-3.5" />
            <span>Policy Pages</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('banners')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'banners'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FiImage className="w-3.5 h-3.5" />
            <span>Promo Banners</span>
          </button>
        </div>
      </div>

      {activeTab === 'pages' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Pages Sidebar List */}
          <div className="lg:col-span-1 bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs space-y-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 px-2">
              Platform Documents
            </h3>
            {pagesLoading ? (
              <div className="space-y-2 animate-pulse">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-9 bg-slate-100 rounded-xl" />
                ))}
              </div>
            ) : (
              pages.map((p) => (
                <button
                  key={p.slug}
                  onClick={() => handleSelectPage(p)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-between cursor-pointer ${
                    selectedPage?.slug === p.slug
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{p.title}</span>
                  <span className="text-[10px] opacity-60 font-mono">/{p.slug}</span>
                </button>
              ))
            )}
          </div>

          {/* Page Content Editor */}
          <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
            {selectedPage ? (
              <form onSubmit={handleSavePage} className="space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{selectedPage.title}</h2>
                    <p className="text-xs text-slate-400 font-mono">URL: /{selectedPage.slug}</p>
                  </div>
                  <button
                    type="submit"
                    disabled={savingPage}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <FiSave className="w-3.5 h-3.5" />
                    <span>{savingPage ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Display Title
                  </label>
                  <input
                    type="text"
                    value={pageForm.title}
                    onChange={(e) => setPageForm({ ...pageForm, title: e.target.value })}
                    required
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Document Body (Markdown / HTML)
                  </label>
                  <textarea
                    rows={16}
                    value={pageForm.content}
                    onChange={(e) => setPageForm({ ...pageForm, content: e.target.value })}
                    required
                    className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white font-mono leading-relaxed"
                  />
                </div>
              </form>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
                Select a document to begin editing
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'banners' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={handleOpenAddBanner}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <FiPlus className="w-4 h-4" />
              <span>Create Promo Banner</span>
            </button>
          </div>

          <DataTable
            columns={bannerColumns}
            data={banners}
            total={banners.length}
            loading={bannersLoading}
            emptyTitle="No banners configured"
            emptyDescription="Create a promotional banner to highlight seasonal discounts on the homepage."
          />
        </div>
      )}

      {/* Banner Add / Edit Modal */}
      <Modal
        isOpen={bannerModal.isOpen}
        onClose={() => setBannerModal((prev) => ({ ...prev, isOpen: false }))}
        title={bannerModal.mode === 'add' ? 'Create Promotion Banner' : 'Edit Banner'}
        subtitle="Manage promotional hero ribbons shown on the guest homepage."
      >
        <form onSubmit={handleSaveBanner} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Banner Title *
            </label>
            <input
              type="text"
              value={bannerModal.formData.title}
              onChange={(e) =>
                setBannerModal((prev) => ({
                  ...prev,
                  formData: { ...prev.formData, title: e.target.value }
                }))
              }
              placeholder="e.g. Monsoon Getaways across Western Ghats"
              required
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Subtitle / Description
            </label>
            <input
              type="text"
              value={bannerModal.formData.subtitle}
              onChange={(e) =>
                setBannerModal((prev) => ({
                  ...prev,
                  formData: { ...prev.formData, subtitle: e.target.value }
                }))
              }
              placeholder="e.g. Book serene villas in Lonavala and Coorg with up to 20% off"
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Background Image URL *
            </label>
            <input
              type="text"
              value={bannerModal.formData.image_url}
              onChange={(e) =>
                setBannerModal((prev) => ({
                  ...prev,
                  formData: { ...prev.formData, image_url: e.target.value }
                }))
              }
              placeholder="https://images.unsplash.com/..."
              required
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Destination URL Link
            </label>
            <input
              type="text"
              value={bannerModal.formData.link_url}
              onChange={(e) =>
                setBannerModal((prev) => ({
                  ...prev,
                  formData: { ...prev.formData, link_url: e.target.value }
                }))
              }
              placeholder="e.g. /search?category=Monsoon"
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Display Order
              </label>
              <input
                type="number"
                value={bannerModal.formData.display_order}
                onChange={(e) =>
                  setBannerModal((prev) => ({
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
                value={bannerModal.formData.status_flag}
                onChange={(e) =>
                  setBannerModal((prev) => ({
                    ...prev,
                    formData: { ...prev.formData, status_flag: Number(e.target.value) }
                  }))
                }
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
              >
                <option value={1}>Live</option>
                <option value={0}>Hidden</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setBannerModal((prev) => ({ ...prev, isOpen: false }))}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={bannerFormLoading}
              className="px-5 py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl transition-all shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {bannerFormLoading ? 'Saving...' : bannerModal.mode === 'add' ? 'Create Banner' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Banner Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, banner: null, targetStatus: null })}
        onConfirm={handleConfirmBannerStatus}
        loading={actionLoading}
        title={confirmModal.targetStatus === 0 ? 'Disable Banner' : 'Publish Banner Live'}
        message={`Are you sure you want to ${
          confirmModal.targetStatus === 0 ? 'hide' : 'publish'
        } "${confirmModal.banner?.title}"?`}
        confirmText={confirmModal.targetStatus === 0 ? 'Disable' : 'Publish'}
        danger={confirmModal.targetStatus === 0}
      />
    </div>
  );
}
