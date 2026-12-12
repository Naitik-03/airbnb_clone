import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import adminService from '../../services/admin.service';
import DataTable from '../../components/common/DataTable';
import ConfirmModal from '../../components/common/ConfirmModal';
import Badge from '../../components/common/Badge';
import { formatDate } from '../../utils/formatters';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Status toggle confirmation modal
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    user: null,
    targetStatus: null
  });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit,
        search,
        ...(roleFilter && { role: roleFilter }),
        ...(statusFilter !== '' && { status: statusFilter })
      };
      const res = await adminService.getUsers(params);
      const data = res.data || res;
      setUsers(data.users || []);
      setTotalCount(data.total_count || 0);
    } catch (err) {
      console.error('Failed to load users:', err);
      toast.error('Failed to load user list');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, roleFilter, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await adminService.updateUserRole(userId, newRole);
      toast.success(`Role updated to ${newRole}`);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    }
  };

  const openStatusConfirm = (user, targetStatus) => {
    setConfirmModal({
      isOpen: true,
      user,
      targetStatus
    });
  };

  const handleStatusConfirm = async () => {
    const { user, targetStatus } = confirmModal;
    if (!user) return;

    setActionLoading(true);
    try {
      await adminService.toggleUserStatus(user.id, targetStatus);
      toast.success(targetStatus === 1 ? 'User activated' : 'User suspended');
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status_flag: targetStatus } : u))
      );
      setConfirmModal({ isOpen: false, user: null, targetStatus: null });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  const roleFilterOptions = [
    { label: 'All Roles', value: '' },
    { label: 'Guests', value: 'guest' },
    { label: 'Hosts', value: 'host' },
    { label: 'Admins', value: 'admin' }
  ];

  const columns = [
    {
      header: 'User',
      accessor: 'first_name',
      sortable: true,
      render: (u) => {
        const initials = (u.first_name?.[0] || 'U').toUpperCase();
        return (
          <div className="flex items-center gap-3">
            {u.avatar_url ? (
              <img
                src={u.avatar_url}
                alt={u.first_name}
                className="w-9 h-9 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-xs">
                {initials}
              </div>
            )}
            <div>
              <p className="font-bold text-slate-900 leading-tight">
                {u.first_name} {u.last_name}
              </p>
              <p className="text-xs text-slate-400 font-normal">{u.email}</p>
            </div>
          </div>
        );
      }
    },
    {
      header: 'Contact / Location',
      accessor: 'phone',
      render: (u) => (
        <div>
          <p className="text-xs font-semibold text-slate-800">{u.phone || '—'}</p>
          <p className="text-[11px] text-slate-400">
            {[u.city, u.country].filter(Boolean).join(', ') || 'India'}
          </p>
        </div>
      )
    },
    {
      header: 'Role Assignment',
      accessor: 'role',
      render: (u) => (
        <select
          value={u.role}
          onChange={(e) => handleRoleChange(u.id, e.target.value)}
          className="text-xs font-semibold border border-slate-300 rounded-lg px-2.5 py-1 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 capitalize cursor-pointer"
        >
          <option value="guest">Guest</option>
          <option value="host">Host</option>
          <option value="admin">Admin</option>
        </select>
      )
    },
    {
      header: 'Activity',
      accessor: 'listings_count',
      render: (u) => (
        <div className="text-xs text-slate-600">
          <span className="font-semibold text-slate-800">{u.listings_count || 0}</span> listings
          <span className="text-slate-300 mx-1.5">·</span>
          <span className="font-semibold text-slate-800">{u.trips_count || 0}</span> trips
        </div>
      )
    },
    {
      header: 'Joined Date',
      accessor: 'created_at',
      sortable: true,
      render: (u) => <span className="text-xs text-slate-500">{formatDate(u.created_at)}</span>
    },
    {
      header: 'Status',
      accessor: 'status_flag',
      render: (u) => {
        const isActive = u.status_flag === 1;
        return (
          <Badge variant={isActive ? 'success' : 'danger'}>
            {isActive ? 'Active' : 'Suspended'}
          </Badge>
        );
      }
    },
    {
      header: 'Action',
      accessor: 'actions',
      render: (u) => {
        const isActive = u.status_flag === 1;
        return (
          <button
            type="button"
            onClick={() => openStatusConfirm(u, isActive ? 0 : 1)}
            className={`text-xs font-semibold px-3 py-1 rounded-lg border transition-all cursor-pointer ${
              isActive
                ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            {isActive ? 'Suspend' : 'Activate'}
          </button>
        );
      }
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          User & Host Governance
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manage system privileges, view account activity, and enforce platform compliance.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={users}
        total={totalCount}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={setLimit}
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search by name, email, phone..."
        filterOptions={roleFilterOptions}
        activeFilter={roleFilter}
        onFilterChange={setRoleFilter}
        loading={loading}
        emptyTitle="No users found"
        emptyDescription="No users match the specified search or role filters."
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, user: null, targetStatus: null })}
        onConfirm={handleStatusConfirm}
        loading={actionLoading}
        title={confirmModal.targetStatus === 0 ? 'Suspend User Account' : 'Reactivate User Account'}
        message={`Are you sure you want to ${
          confirmModal.targetStatus === 0 ? 'suspend' : 'reactivate'
        } ${confirmModal.user?.first_name} ${confirmModal.user?.last_name}? ${
          confirmModal.targetStatus === 0
            ? 'The user will be immediately blocked from signing in and managing listings.'
            : 'The user will regain standard platform access.'
        }`}
        confirmText={confirmModal.targetStatus === 0 ? 'Suspend Account' : 'Reactivate Account'}
        danger={confirmModal.targetStatus === 0}
      />
    </div>
  );
}
