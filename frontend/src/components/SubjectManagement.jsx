import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { getSubjects, createSubject, updateSubject, setSubjectStatus, getDepartments } from '../api/adminApi.js';
import { Plus, Search, Edit2, CheckCircle2, XCircle, BookOpen, AlertCircle, X } from 'lucide-react';
import './UserManagement.css';

const PAGE_SIZE = 10;

const SubjectManagement = () => {
  const [subjects, setSubjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editSubject, setEditSubject] = useState(null);
  const [formData, setFormData] = useState({ subjectName: '', subjectCode: '', department: '', description: '' });
  const [formError, setFormError] = useState('');
  const [confirmData, setConfirmData] = useState({ isOpen: false, subject: null });

  // Debounced search
  const [searchTerm, setSearchTerm] = useState('');
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const fetchDepartmentsList = useCallback(async () => {
    try {
      const data = await getDepartments({ limit: 100 });
      setDepartments(data.departments || []);
    } catch {
      // non-fatal
    }
  }, []);

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getSubjects({
        page,
        limit: PAGE_SIZE,
        search,
        department: departmentFilter,
      });
      setSubjects(data.subjects || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load subjects');
    } finally {
      setLoading(false);
    }
  }, [page, search, departmentFilter]);

  useEffect(() => {
    fetchDepartmentsList();
  }, [fetchDepartmentsList]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  const handleOpenCreate = () => {
    setEditSubject(null);
    setFormData({
      subjectName: '',
      subjectCode: '',
      department: departments[0]?._id || '',
      description: '',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (subject) => {
    setEditSubject(subject);
    setFormData({
      subjectName: subject.subjectName,
      subjectCode: subject.subjectCode,
      department: subject.department?._id || subject.department || '',
      description: subject.description || '',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      if (editSubject) {
        await updateSubject(editSubject._id, formData);
      } else {
        await createSubject(formData);
      }
      setShowModal(false);
      fetchSubjects();
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Failed to save subject');
    }
  };

  const handleToggleStatus = async () => {
    if (!confirmData.subject?._id) return;
    try {
      await setSubjectStatus(confirmData.subject._id, !confirmData.subject.isActive);
      setConfirmData({ isOpen: false, subject: null });
      fetchSubjects();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update subject status');
      setConfirmData({ isOpen: false, subject: null });
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;

  return (
    <div className="admin-dashboard-layout">
      <Sidebar />
      <div className="admin-main">
        <Header title="Subject Management" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Subject Management</h2>
                <p>Maintain curriculum subjects, course syllabus, and department mappings</p>
              </div>
              <button type="button" className="btn-primary" onClick={handleOpenCreate}>
                <Plus size={16} /> Add Subject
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
                    placeholder="Search by subject name or code..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="control-input"
                  />
                </div>
                <select
                  value={departmentFilter}
                  onChange={(e) => {
                    setDepartmentFilter(e.target.value);
                    setPage(1);
                  }}
                  className="control-select"
                >
                  <option value="">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.departmentName} ({dept.departmentCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="table-responsive">
                <table className="mgmt-table">
                  <thead>
                    <tr>
                      <th>Subject Name</th>
                      <th>Course Code</th>
                      <th>Department</th>
                      <th>Description</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr className="table-loading-row">
                        <td colSpan="6">Loading curriculum subjects...</td>
                      </tr>
                    ) : subjects.length === 0 ? (
                      <tr>
                        <td colSpan="6">
                          <div className="table-empty-state">
                            <BookOpen size={40} strokeWidth={1.5} />
                            <h4>No subjects found</h4>
                            <p>Add subjects and assign them to active academic departments.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      subjects.map((sub) => (
                        <tr key={sub._id}>
                          <td>
                            <strong style={{ color: 'var(--color-text)' }}>{sub.subjectName}</strong>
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
                              {sub.subjectCode}
                            </span>
                          </td>
                          <td>
                            <span className="role-badge teacher" style={{ fontWeight: 500 }}>
                              {sub.department?.departmentName || '—'}
                            </span>
                          </td>
                          <td style={{ color: 'var(--color-text-muted)', maxWidth: '280px' }}>
                            {sub.description || '—'}
                          </td>
                          <td>
                            <span className={`status-badge ${sub.isActive ? 'active' : 'inactive'}`}>
                              <span className="status-dot" />
                              {sub.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>
                            <div className="actions-cell">
                              <button
                                type="button"
                                className="btn-icon"
                                title="Edit subject"
                                onClick={() => handleOpenEdit(sub)}
                              >
                                <Edit2 size={15} />
                              </button>
                              <button
                                type="button"
                                className={`btn-icon ${sub.isActive ? 'danger' : 'success'}`}
                                title={sub.isActive ? 'Deactivate subject' : 'Activate subject'}
                                onClick={() => setConfirmData({ isOpen: true, subject: sub })}
                              >
                                {sub.isActive ? <XCircle size={15} /> : <CheckCircle2 size={15} />}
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
                  Showing page {page} of {totalPages} ({total} total subjects)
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

          {/* Subject Form Modal */}
          {showModal && (
            <div className="modal-backdrop">
              <div className="modal-card">
                <div className="modal-header">
                  <h3>{editSubject ? 'Edit Subject' : 'Add New Subject'}</h3>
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
                      <label>Subject Name *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Data Structures & Algorithms"
                        required
                        value={formData.subjectName}
                        onChange={(e) => setFormData({ ...formData, subjectName: e.target.value })}
                      />
                    </div>

                    <div className="form-field">
                      <label>Subject Code *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. CS201"
                        required
                        value={formData.subjectCode}
                        onChange={(e) => setFormData({ ...formData, subjectCode: e.target.value })}
                      />
                    </div>

                    <div className="form-field">
                      <label>Department Affiliation *</label>
                      <select
                        className="form-input"
                        required
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      >
                        <option value="">Select Department</option>
                        {departments.map((dept) => (
                          <option key={dept._id} value={dept._id}>
                            {dept.departmentName} ({dept.departmentCode})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Course Description</label>
                      <textarea
                        className="form-input"
                        rows="3"
                        placeholder="Overview of syllabus and course objectives..."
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
                      {editSubject ? 'Update Subject' : 'Create Subject'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <ConfirmDialog
            isOpen={confirmData.isOpen}
            title={confirmData.subject?.isActive ? 'Deactivate Subject' : 'Activate Subject'}
            message={`Are you sure you want to ${
              confirmData.subject?.isActive ? 'deactivate' : 'activate'
            } "${confirmData.subject?.subjectName}"?`}
            onConfirm={handleToggleStatus}
            onCancel={() => setConfirmData({ isOpen: false, subject: null })}
          />
        </main>
      </div>
    </div>
  );
};

export default SubjectManagement;
