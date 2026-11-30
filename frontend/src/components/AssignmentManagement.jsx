import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import {
  getAssignments,
  getAssignmentOptions,
  assignTeacherSubject,
  removeAssignment,
} from '../api/adminApi.js';
import { Plus, Search, Trash2, UserCheck, BookOpen, AlertCircle, X, ShieldAlert } from 'lucide-react';
import './UserManagement.css';

const AssignmentManagement = () => {
  const [assignments, setAssignments] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [confirmData, setConfirmData] = useState({ isOpen: false, assignment: null });

  // Filters
  const [search, setSearch] = useState('');
  const [teacherFilter, setTeacherFilter] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');

  // Fetch dropdown options (teachers & subjects)
  const fetchOptions = useCallback(async () => {
    try {
      const data = await getAssignmentOptions();
      setTeachers(data.teachers || []);
      setSubjects(data.subjects || []);
    } catch {
      // non-fatal
    }
  }, []);

  // Fetch all assignments with filters
  const fetchAssignmentsList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        ...(teacherFilter && { teacherId: teacherFilter }),
        ...(subjectFilter && { subjectId: subjectFilter }),
        ...(search && { search }),
      };
      const data = await getAssignments(params);
      setAssignments(data.assignments || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  }, [teacherFilter, subjectFilter, search]);

  useEffect(() => {
    fetchOptions();
  }, [fetchOptions]);

  useEffect(() => {
    fetchAssignmentsList();
  }, [fetchAssignmentsList]);

  const handleOpenAssignModal = () => {
    setSelectedTeacher(teachers[0]?._id || '');
    setSelectedSubject(subjects[0]?._id || '');
    setFormError('');
    setShowModal(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!selectedTeacher || !selectedSubject) {
      setFormError('Please select both a teacher and a subject');
      return;
    }
    setSaving(true);
    try {
      await assignTeacherSubject({
        teacherId: selectedTeacher,
        subjectId: selectedSubject,
      });
      setShowModal(false);
      fetchAssignmentsList();
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Failed to assign subject');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!confirmData.assignment?._id) return;
    try {
      await removeAssignment(confirmData.assignment._id);
      setConfirmData({ isOpen: false, assignment: null });
      fetchAssignmentsList();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to remove assignment');
      setConfirmData({ isOpen: false, assignment: null });
    }
  };

  return (
    <div className="admin-dashboard-layout">
      <Sidebar />
      <div className="admin-main">
        <Header title="Teacher-Subject Assignments" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Teacher–Subject Assignments</h2>
                <p>Authorize faculty instructors to teach accredited courses and academic subjects</p>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={handleOpenAssignModal}
              >
                <Plus size={16} /> Assign Subject to Teacher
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
                    placeholder="Search by instructor name, email, or subject code..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="control-input"
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <select
                    value={teacherFilter}
                    onChange={(e) => setTeacherFilter(e.target.value)}
                    className="control-select"
                  >
                    <option value="">All Teachers</option>
                    {teachers.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.fullName}
                      </option>
                    ))}
                  </select>

                  <select
                    value={subjectFilter}
                    onChange={(e) => setSubjectFilter(e.target.value)}
                    className="control-select"
                  >
                    <option value="">All Subjects</option>
                    {subjects.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.subjectName} ({s.subjectCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="table-responsive">
                <table className="mgmt-table">
                  <thead>
                    <tr>
                      <th>Assigned Teacher</th>
                      <th>Subject & Code</th>
                      <th>Department</th>
                      <th>Assigned On</th>
                      <th>Assigned By</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr className="table-loading-row">
                        <td colSpan="6">Loading assignment records...</td>
                      </tr>
                    ) : assignments.length === 0 ? (
                      <tr>
                        <td colSpan="6">
                          <div className="table-empty-state">
                            <BookOpen size={40} strokeWidth={1.5} />
                            <h4>No assignments found</h4>
                            <p>Assign qualified teachers to active subjects to empower instructor workflows.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      assignments.map((item) => (
                        <tr key={item._id}>
                          <td>
                            <div className="user-cell">
                              <div className="user-cell__avatar" style={{ background: '#ede9fe', color: '#6d28d9' }}>
                                {item.teacher?.fullName ? item.teacher.fullName.charAt(0).toUpperCase() : 'T'}
                              </div>
                              <div className="user-cell__details">
                                <span className="user-cell__name">{item.teacher?.fullName || '—'}</span>
                                <span className="user-cell__email">{item.teacher?.email || '—'}</span>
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
                            {item.assignedAt ? new Date(item.assignedAt).toLocaleDateString() : '—'}
                          </td>
                          <td style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                            {item.assignedBy?.fullName || 'Admin'}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn-icon danger"
                              title="Revoke subject assignment"
                              onClick={() => setConfirmData({ isOpen: true, assignment: item })}
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mgmt-pagination">
                <span>Total Active Assignments: {assignments.length}</span>
              </div>
            </div>
          </div>

          {/* Assign Modal */}
          {showModal && (
            <div className="modal-backdrop">
              <div className="modal-card">
                <div className="modal-header">
                  <h3>Assign Subject to Instructor</h3>
                  <button type="button" className="modal-close-btn" onClick={() => setShowModal(false)}>
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleAssignSubmit}>
                  <div className="modal-body">
                    {formError && (
                      <div className="error-banner">
                        <AlertCircle size={16} />
                        <span>{formError}</span>
                      </div>
                    )}

                    <div className="form-field">
                      <label>Select Active Teacher *</label>
                      <select
                        className="form-input"
                        required
                        value={selectedTeacher}
                        onChange={(e) => setSelectedTeacher(e.target.value)}
                      >
                        <option value="">Choose an instructor...</option>
                        {teachers.map((t) => (
                          <option key={t._id} value={t._id}>
                            {t.fullName} ({t.email})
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
                        <option value="">Choose a curriculum subject...</option>
                        {subjects.map((s) => (
                          <option key={s._id} value={s._id}>
                            {s.subjectName} — {s.subjectCode} ({s.department?.departmentCode || 'Dept'})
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
                      {saving ? 'Assigning...' : 'Assign Subject'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <ConfirmDialog
            isOpen={confirmData.isOpen}
            danger={true}
            confirmText="Revoke Assignment"
            title="Revoke Subject Assignment"
            message={`Are you sure you want to remove assignment of "${confirmData.assignment?.subject?.subjectName}" from ${confirmData.assignment?.teacher?.fullName}?`}
            onConfirm={handleConfirmRemove}
            onCancel={() => setConfirmData({ isOpen: false, assignment: null })}
          />
        </main>
      </div>
    </div>
  );
};

export default AssignmentManagement;
