import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import {
  getEnrollments,
  getEnrollmentById,
  getEnrollmentOptions,
  enrollStudent,
  removeEnrollment,
} from '../api/adminApi.js';
import {
  Plus,
  Search,
  Trash2,
  Eye,
  GraduationCap,
  AlertCircle,
  CheckCircle2,
  X,
  Calendar
} from 'lucide-react';
import './UserManagement.css';

const PAGE_SIZE = 10;

const EnrollmentManagement = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Search & Filter (debounced search)
  const [searchTerm, setSearchTerm] = useState('');
  const [search, setSearch] = useState('');
  const [studentFilter, setStudentFilter] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // View Details modal
  const [detailItem, setDetailItem] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Remove confirmation
  const [confirmData, setConfirmData] = useState({ isOpen: false, item: null });

  // Fetch dropdown options (active students & subjects)
  const fetchOptions = useCallback(async () => {
    try {
      const data = await getEnrollmentOptions();
      setStudents(data.students || []);
      setSubjects(data.subjects || []);
    } catch {
      // non-fatal
    }
  }, []);

  // Fetch enrollments with pagination and filters
  const fetchEnrollmentsList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit: PAGE_SIZE,
        ...(studentFilter && { studentId: studentFilter }),
        ...(subjectFilter && { subjectId: subjectFilter }),
        ...(search && { search }),
      };
      const data = await getEnrollments(params);
      setEnrollments(data.enrollments || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load enrollment records');
    } finally {
      setLoading(false);
    }
  }, [page, studentFilter, subjectFilter, search]);

  useEffect(() => {
    fetchOptions();
  }, [fetchOptions]);

  useEffect(() => {
    fetchEnrollmentsList();
  }, [fetchEnrollmentsList]);

  const handleOpenEnrollModal = () => {
    setSelectedStudent(students[0]?._id || '');
    setSelectedSubject(subjects[0]?._id || '');
    setFormError('');
    setShowModal(true);
  };

  const handleViewDetails = async (id) => {
    setDetailLoading(true);
    setDetailItem({ loading: true });
    try {
      const data = await getEnrollmentById(id);
      setDetailItem(data);
    } catch (err) {
      setDetailItem(null);
      setError(err.response?.data?.message || err.message || 'Failed to load enrollment details');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleEnrollSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!selectedStudent || !selectedSubject) {
      setFormError('Please select both a student and a subject');
      return;
    }

    setSaving(true);
    try {
      await enrollStudent({
        studentId: selectedStudent,
        subjectId: selectedSubject,
      });
      setShowModal(false);
      setSuccessMsg('Student successfully enrolled in subject.');
      setTimeout(() => setSuccessMsg(''), 4000);
      setPage(1);
      fetchEnrollmentsList();
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Failed to enroll student');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!confirmData.item?._id) return;
    try {
      await removeEnrollment(confirmData.item._id);
      setConfirmData({ isOpen: false, item: null });
      setSuccessMsg('Enrollment record removed successfully.');
      setTimeout(() => setSuccessMsg(''), 4000);
      fetchEnrollmentsList();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to remove enrollment');
      setConfirmData({ isOpen: false, item: null });
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;

  return (
    <div className="admin-dashboard-layout">
      <Sidebar />
      <div className="admin-main">
        <Header title="Student Course Enrollments" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Student–Subject Enrollments</h2>
                <p>Register and manage students enrolled in university academic subjects and course curriculums</p>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={handleOpenEnrollModal}
                disabled={students.length === 0 || subjects.length === 0}
                title={students.length === 0 ? 'No active students available' : 'Enroll Student'}
              >
                <Plus size={16} /> Enroll Student in Subject
              </button>
            </div>

            {successMsg && (
              <div style={{
                padding: '0.85rem 1.25rem',
                backgroundColor: 'var(--color-success-bg)',
                color: 'var(--color-success-text)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid #a7f3d0',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.88rem'
              }}>
                <CheckCircle2 size={16} />
                <span>{successMsg}</span>
              </div>
            )}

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
                    placeholder="Search by student name, email, or course code..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setPage(1);
                    }}
                    className="control-input"
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <select
                    value={studentFilter}
                    onChange={(e) => {
                      setStudentFilter(e.target.value);
                      setPage(1);
                    }}
                    className="control-select"
                  >
                    <option value="">All Students</option>
                    {students.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.fullName}
                      </option>
                    ))}
                  </select>

                  <select
                    value={subjectFilter}
                    onChange={(e) => {
                      setSubjectFilter(e.target.value);
                      setPage(1);
                    }}
                    className="control-select"
                  >
                    <option value="">All Subjects</option>
                    {subjects.map((sub) => (
                      <option key={sub._id} value={sub._id}>
                        {sub.subjectName} ({sub.subjectCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="table-responsive">
                <table className="mgmt-table">
                  <thead>
                    <tr>
                      <th>Enrolled Student</th>
                      <th>Subject & Code</th>
                      <th>Department</th>
                      <th>Enrolled On</th>
                      <th>Enrolled By</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr className="table-loading-row">
                        <td colSpan="6">Loading enrollment records...</td>
                      </tr>
                    ) : enrollments.length === 0 ? (
                      <tr>
                        <td colSpan="6">
                          <div className="table-empty-state">
                            <GraduationCap size={40} strokeWidth={1.5} />
                            <h4>No student enrollments found</h4>
                            <p>
                              {searchTerm || studentFilter || subjectFilter
                                ? 'No enrollment records match your search criteria.'
                                : 'Enroll active students into accredited courses to grant syllabus and study material access.'}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      enrollments.map((item) => (
                        <tr key={item._id}>
                          <td>
                            <div className="user-cell">
                              <div className="user-cell__avatar" style={{ background: '#ede9fe', color: '#6d28d9' }}>
                                {item.student?.fullName ? item.student.fullName.charAt(0).toUpperCase() : 'S'}
                              </div>
                              <div className="user-cell__details">
                                <span className="user-cell__name">{item.student?.fullName || '—'}</span>
                                <span className="user-cell__email">{item.student?.email || '—'}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <strong style={{ color: 'var(--color-text)' }}>
                                {item.subject?.subjectName || '—'}
                              </strong>
                              <span style={{
                                fontFamily: 'monospace',
                                color: 'var(--primary-700)',
                                fontWeight: 600,
                                fontSize: '0.82rem'
                              }}>
                                {item.subject?.subjectCode || '—'}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className="role-badge teacher" style={{ fontWeight: 500 }}>
                              {item.subject?.department?.departmentName || '—'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                              <Calendar size={14} />
                              <span>{item.enrolledAt ? new Date(item.enrolledAt).toLocaleDateString() : '—'}</span>
                            </div>
                          </td>
                          <td style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                            {item.assignedBy?.fullName || 'Admin'}
                          </td>
                          <td>
                            <div className="actions-cell">
                              <button
                                type="button"
                                className="btn-icon"
                                title="View enrollment details"
                                onClick={() => handleViewDetails(item._id)}
                              >
                                <Eye size={15} />
                              </button>
                              <button
                                type="button"
                                className="btn-icon danger"
                                title="Revoke student course enrollment"
                                onClick={() => setConfirmData({ isOpen: true, item })}
                              >
                                <Trash2 size={15} />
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
                  Showing page {page} of {totalPages} ({total} total enrollments)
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

          {/* Enroll Student Modal */}
          {showModal && (
            <div className="modal-backdrop">
              <div className="modal-card">
                <div className="modal-header">
                  <h3>Enroll Student in Subject</h3>
                  <button type="button" className="modal-close-btn" onClick={() => setShowModal(false)}>
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleEnrollSubmit}>
                  <div className="modal-body">
                    {formError && (
                      <div className="error-banner">
                        <AlertCircle size={16} />
                        <span>{formError}</span>
                      </div>
                    )}

                    <div className="form-field">
                      <label>Select Active Student *</label>
                      <select
                        className="form-input"
                        required
                        value={selectedStudent}
                        onChange={(e) => setSelectedStudent(e.target.value)}
                      >
                        <option value="">Choose a student...</option>
                        {students.map((st) => (
                          <option key={st._id} value={st._id}>
                            {st.fullName} ({st.email})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Select Active Subject *</label>
                      <select
                        className="form-input"
                        required
                        value={selectedSubject}
                        onChange={(e) => setSelectedSubject(e.target.value)}
                      >
                        <option value="">Choose an accredited subject...</option>
                        {subjects.map((sub) => (
                          <option key={sub._id} value={sub._id}>
                            {sub.subjectName} — {sub.subjectCode} ({sub.department?.departmentCode || 'Dept'})
                          </option>
                        ))}
                      </select>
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
                    <button type="submit" className="btn-primary" disabled={saving}>
                      {saving ? 'Enrolling...' : 'Confirm Enrollment'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Enrollment Details Modal */}
          {detailItem && (
            <div className="modal-backdrop">
              <div className="modal-card">
                <div className="modal-header">
                  <h3>Enrollment Details</h3>
                  <button type="button" className="modal-close-btn" onClick={() => setDetailItem(null)}>
                    <X size={18} />
                  </button>
                </div>
                <div className="modal-body">
                  {detailLoading || detailItem.loading ? (
                    <p style={{ color: 'var(--color-text-muted)', padding: '1rem 0' }}>Loading enrollment details...</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem' }}>
                      <div>
                        <strong style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', textTransform: 'uppercase' }}>Student</strong>
                        <div>{detailItem.student?.fullName || '—'} ({detailItem.student?.email || '—'})</div>
                        <div style={{ marginTop: '0.25rem' }}>
                          <span className={`status-badge ${detailItem.student?.isActive ? 'active' : 'inactive'}`}>
                            <span className="status-dot" />
                            {detailItem.student?.isActive ? 'Active Student' : 'Inactive Student'}
                          </span>
                        </div>
                      </div>
                      <div>
                        <strong style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', textTransform: 'uppercase' }}>Subject</strong>
                        <div>{detailItem.subject?.subjectName || '—'} ({detailItem.subject?.subjectCode || '—'})</div>
                        <div style={{ color: 'var(--color-text-muted)', fontSize: '0.84rem' }}>
                          Department: {detailItem.subject?.department?.departmentName || '—'} ({detailItem.subject?.department?.departmentCode || '—'})
                        </div>
                      </div>
                      <div>
                        <strong style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', textTransform: 'uppercase' }}>Assigned By</strong>
                        <div>{detailItem.assignedBy?.fullName || 'Admin'} ({detailItem.assignedBy?.email || '—'})</div>
                      </div>
                      <div>
                        <strong style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', textTransform: 'uppercase' }}>Enrolled On</strong>
                        <div>{detailItem.enrolledAt ? new Date(detailItem.enrolledAt).toLocaleString() : '—'}</div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn-secondary" onClick={() => setDetailItem(null)}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          <ConfirmDialog
            isOpen={confirmData.isOpen}
            danger={true}
            confirmText="Remove Enrollment"
            title="Remove Course Enrollment"
            message={`Are you sure you want to remove ${confirmData.item?.student?.fullName} from "${confirmData.item?.subject?.subjectName}"? The student will lose access to course materials.`}
            onConfirm={handleConfirmRemove}
            onCancel={() => setConfirmData({ isOpen: false, item: null })}
          />
        </main>
      </div>
    </div>
  );
};

export default EnrollmentManagement;
