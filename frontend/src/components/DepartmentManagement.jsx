import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { getDepartments, createDepartment, updateDepartment, setDepartmentStatus } from '../api/adminApi.js';
import { Plus, Search, Edit2, CheckCircle2, XCircle, Layers, AlertCircle, X } from 'lucide-react';
import './UserManagement.css';

const PAGE_SIZE = 10;

const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editDept, setEditDept] = useState(null);
  const [formData, setFormData] = useState({ departmentName: '', departmentCode: '', description: '' });
  const [formError, setFormError] = useState('');
  const [confirmData, setConfirmData] = useState({ isOpen: false, dept: null });

  // Debounced search
  const [searchTerm, setSearchTerm] = useState('');
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDepartments({ page, limit: PAGE_SIZE, search });
      setDepartments(data.departments || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const handleOpenCreate = () => {
    setEditDept(null);
    setFormData({ departmentName: '', departmentCode: '', description: '' });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (dept) => {
    setEditDept(dept);
    setFormData({
      departmentName: dept.departmentName,
      departmentCode: dept.departmentCode,
      description: dept.description || '',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      if (editDept) {
        await updateDepartment(editDept._id, formData);
      } else {
        await createDepartment(formData);
      }
      setShowModal(false);
      fetchDepartments();
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Failed to save department');
    }
  };

  const handleToggleStatus = async () => {
    if (!confirmData.dept?._id) return;
    try {
      await setDepartmentStatus(confirmData.dept._id, !confirmData.dept.isActive);
      setConfirmData({ isOpen: false, dept: null });
      fetchDepartments();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update department status');
      setConfirmData({ isOpen: false, dept: null });
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;

  return (
    <div className="admin-dashboard-layout">
      <Sidebar />
      <div className="admin-main">
        <Header title="Department Management" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Department Management</h2>
                <p>Manage university academic divisions, faculty units, and department codes</p>
              </div>
              <button type="button" className="btn-primary" onClick={handleOpenCreate}>
                <Plus size={16} /> Add Department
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
                    placeholder="Search by department name or code..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="control-input"
                  />
                </div>
              </div>

              <div className="table-responsive">
                <table className="mgmt-table">
                  <thead>
                    <tr>
                      <th>Department Name</th>
                      <th>Code</th>
                      <th>Description</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr className="table-loading-row">
                        <td colSpan="6">Loading departments data...</td>
                      </tr>
                    ) : departments.length === 0 ? (
                      <tr>
                        <td colSpan="6">
                          <div className="table-empty-state">
                            <Layers size={40} strokeWidth={1.5} />
                            <h4>No departments found</h4>
                            <p>Get started by creating your institution's academic departments.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      departments.map((dept) => (
                        <tr key={dept._id}>
                          <td>
                            <strong style={{ color: 'var(--color-text)' }}>{dept.departmentName}</strong>
                          </td>
                          <td>
                            <span style={{
                              fontFamily: 'monospace',
                              backgroundColor: 'var(--primary-50)',
                              color: 'var(--primary-700)',
                              padding: '0.2rem 0.5rem',
                              borderRadius: '4px',
                              fontWeight: 600,
                              fontSize: '0.85rem'
                            }}>
                              {dept.departmentCode}
                            </span>
                          </td>
                          <td style={{ color: 'var(--color-text-muted)', maxWidth: '300px' }}>
                            {dept.description || '—'}
                          </td>
                          <td>
                            <span className={`status-badge ${dept.isActive ? 'active' : 'inactive'}`}>
                              <span className="status-dot" />
                              {dept.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>
                            {dept.createdAt ? new Date(dept.createdAt).toLocaleDateString() : '—'}
                          </td>
                          <td>
                            <div className="actions-cell">
                              <button
                                type="button"
                                className="btn-icon"
                                title="Edit department"
                                onClick={() => handleOpenEdit(dept)}
                              >
                                <Edit2 size={15} />
                              </button>
                              <button
                                type="button"
                                className={`btn-icon ${dept.isActive ? 'danger' : 'success'}`}
                                title={dept.isActive ? 'Deactivate department' : 'Activate department'}
                                onClick={() => setConfirmData({ isOpen: true, dept })}
                              >
                                {dept.isActive ? <XCircle size={15} /> : <CheckCircle2 size={15} />}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mgmt-pagination">
                <span>
                  Showing page {page} of {totalPages} ({total} total departments)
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

          {/* Department Form Modal */}
          {showModal && (
            <div className="modal-backdrop">
              <div className="modal-card">
                <div className="modal-header">
                  <h3>{editDept ? 'Edit Department' : 'Add New Department'}</h3>
                  <button type="button" className="modal-close-btn" onClick={() => setShowModal(false)}>
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleSave}>
                  <div className="modal-body">
                    {formError && (
                      <div className="error-banner">
                        <AlertCircle size={16} />
                        <span>{formError}</span>
                      </div>
                    )}

                    <div className="form-field">
                      <label>Department Name *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Computer Science & Engineering"
                        required
                        value={formData.departmentName}
                        onChange={(e) => setFormData({ ...formData, departmentName: e.target.value })}
                      />
                    </div>

                    <div className="form-field">
                      <label>Department Code *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. CSE or MATH"
                        required
                        value={formData.departmentCode}
                        onChange={(e) => setFormData({ ...formData, departmentCode: e.target.value })}
                      />
                    </div>

                    <div className="form-field">
                      <label>Description</label>
                      <textarea
                        className="form-input"
                        rows="3"
                        placeholder="Brief overview of department scope..."
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setShowModal(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      {editDept ? 'Update Department' : 'Create Department'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <ConfirmDialog
            isOpen={confirmData.isOpen}
            title={confirmData.dept?.isActive ? 'Deactivate Department' : 'Activate Department'}
            message={`Are you sure you want to ${
              confirmData.dept?.isActive ? 'deactivate' : 'activate'
            } "${confirmData.dept?.departmentName}"?`}
            onConfirm={handleToggleStatus}
            onCancel={() => setConfirmData({ isOpen: false, dept: null })}
          />
        </main>
      </div>
    </div>
  );
};

export default DepartmentManagement;
