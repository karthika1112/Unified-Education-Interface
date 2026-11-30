import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import UserFormModal from './UserFormModal.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { getUsers, createUser, updateUser, setUserStatus } from '../api/adminApi.js';
import { Plus, Search, Edit2, CheckCircle2, XCircle, Users as UsersIcon, AlertCircle } from 'lucide-react';
import './UserManagement.css';

const PAGE_SIZE = 10;

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [showCreate, setShowCreate] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [confirmData, setConfirmData] = useState({ isOpen: false, user: null });

  // Debounced search term
  const [searchTerm, setSearchTerm] = useState('');
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit: PAGE_SIZE,
        ...(roleFilter && { role: roleFilter }),
        ...(search && { search }),
      };
      const data = await getUsers(params);
      setUsers(data.users || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page, roleFilter, search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;

  const handleCreate = async (payload) => {
    try {
      await createUser(payload);
      setShowCreate(false);
      setPage(1);
      await fetchUsers();
    } catch (err) {
      throw err;
    }
  };

  const handleEdit = async (payload) => {
    const userId = editUser?._id || editUser?.id;
    if (!userId) {
      alert('Error: Invalid user reference.');
      return;
    }
    try {
      await updateUser(userId, payload);
      setEditUser(null);
      await fetchUsers();
    } catch (err) {
      throw err;
    }
  };

  const handleOpenToggleStatus = (u) => {
    const userId = u?._id || u?.id;
    if (!userId) {
      console.error('Cannot toggle status: Missing user ID', u);
      return;
    }
    setConfirmData({ isOpen: true, user: u });
  };

  const confirmToggleStatus = async () => {
    const { user } = confirmData;
    const userId = user?._id || user?.id;

    if (!userId) {
      console.error('Validation Error: user ID is undefined in confirmToggleStatus');
      setConfirmData({ isOpen: false, user: null });
      return;
    }

    try {
      await setUserStatus(userId, !user.isActive);
      setConfirmData({ isOpen: false, user: null });
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update user status');
      setConfirmData({ isOpen: false, user: null });
    }
  };

  return (
    <div className="admin-dashboard-layout">
      <Sidebar />
      <div className="admin-main">
        <Header title="User Management" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>User Management</h2>
                <p>Register, monitor, and regulate permissions for students and faculty members</p>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setShowCreate(true)}
              >
                <Plus size={16} /> Add New User
              </button>
            </div>

            {error && (
              <div className="error-banner">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="mgmt-card">
              <div className="mgmt-controls">
                <div className="search-input-wrapper">
                  <Search size={16} className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search by full name or email address..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="control-input"
                  />
                </div>
                <select
                  value={roleFilter}
                  onChange={(e) => {
                    setRoleFilter(e.target.value);
                    setPage(1);
                  }}
                  className="control-select"
                >
                  <option value="">All Account Roles</option>
                  <option value="student">Student</option>
                  <option value="teacher">Teacher / Faculty</option>
                </select>
              </div>

              <div className="table-responsive">
                <table className="mgmt-table">
                  <thead>
                    <tr>
                      <th>User Profile</th>
                      <th>Account Role</th>
                      <th>Account Status</th>
                      <th>Registered On</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr className="table-loading-row">
                        <td colSpan="5">Loading users data...</td>
                      </tr>
                    ) : users.length === 0 ? (
                      <tr>
                        <td colSpan="5">
                          <div className="table-empty-state">
                            <UsersIcon size={40} strokeWidth={1.5} />
                            <h4>No users found</h4>
                            <p>Try modifying your search filter or add a new user record.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      users.map((u) => {
                        const uid = u._id || u.id;
                        const initial = u.fullName ? u.fullName.charAt(0).toUpperCase() : 'U';
                        return (
                          <tr key={uid}>
                            <td>
                              <div className="user-cell">
                                <div className="user-cell__avatar">{initial}</div>
                                <div className="user-cell__details">
                                  <span className="user-cell__name">{u.fullName}</span>
                                  <span className="user-cell__email">{u.email}</span>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className={`role-badge ${u.role}`}>
                                {u.role}
                              </span>
                            </td>
                            <td>
                              <span className={`status-badge ${u.isActive ? 'active' : 'inactive'}`}>
                                <span className="status-dot" />
                                {u.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td>
                              {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                            </td>
                            <td>
                              <div className="actions-cell">
                                <button
                                  type="button"
                                  className="btn-icon"
                                  title="Edit user details"
                                  onClick={() => setEditUser(u)}
                                >
                                  <Edit2 size={15} />
                                </button>
                                <button
                                  type="button"
                                  className={`btn-icon ${u.isActive ? 'danger' : 'success'}`}
                                  title={u.isActive ? 'Deactivate account' : 'Activate account'}
                                  onClick={() => handleOpenToggleStatus(u)}
                                >
                                  {u.isActive ? <XCircle size={15} /> : <CheckCircle2 size={15} />}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mgmt-pagination">
                <span>
                  Showing page {page} of {totalPages} ({total} total records)
                </span>
                <div className="pagination-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page <= 1}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                    disabled={page >= totalPages}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* User Form Modal */}
          <UserFormModal
            isOpen={showCreate}
            mode="create"
            onClose={() => setShowCreate(false)}
            onSubmit={handleCreate}
            loading={loading}
          />

          <UserFormModal
            isOpen={!!editUser}
            mode="edit"
            initialData={editUser || undefined}
            onClose={() => setEditUser(null)}
            onSubmit={handleEdit}
            loading={loading}
          />

          {/* Confirmation Dialog */}
          <ConfirmDialog
            isOpen={confirmData.isOpen}
            title={confirmData.user?.isActive ? 'Deactivate Account' : 'Activate Account'}
            message={`Are you sure you want to ${
              confirmData.user?.isActive ? 'deactivate' : 'activate'
            } ${confirmData.user?.fullName}?`}
            onConfirm={confirmToggleStatus}
            onCancel={() => setConfirmData({ isOpen: false, user: null })}
          />
        </main>
      </div>
    </div>
  );
};

export default UserManagement;
