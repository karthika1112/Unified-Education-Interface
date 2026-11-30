import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import TeacherSidebar from './TeacherSidebar.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import {
  getTeacherMySubjects,
} from '../api/adminApi.js';
import {
  getTeacherCoursework,
  createTeacherCoursework,
  updateTeacherCoursework,
  deleteTeacherCoursework,
  getCourseworkSubmissions,
  gradeCourseworkSubmission,
} from '../api/courseworkApi.js';
import {
  Plus,
  Search,
  FileCheck2,
  Trash2,
  Edit2,
  AlertCircle,
  X,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Eye,
  Star,
  Clock,
  Users,
  Send,
} from 'lucide-react';
import './UserManagement.css';

const TeacherAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Create/Edit Modal states
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formSubjectId, setFormSubjectId] = useState('');
  const [formDueDate, setFormDueDate] = useState('');
  const [formMaxMarks, setFormMaxMarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Delete Confirm Dialog
  const [confirmData, setConfirmData] = useState({ isOpen: false, item: null });

  // Submissions View
  const [viewSubmissions, setViewSubmissions] = useState(null); // assignment object
  const [submissions, setSubmissions] = useState([]);
  const [subsLoading, setSubsLoading] = useState(false);

  // Grading Modal
  const [gradeModal, setGradeModal] = useState(null); // submission object
  const [gradeMarks, setGradeMarks] = useState('');
  const [gradeFeedback, setGradeFeedback] = useState('');
  const [grading, setGrading] = useState(false);
  const [gradeError, setGradeError] = useState('');

  const fetchSubjects = useCallback(async () => {
    try {
      const data = await getTeacherMySubjects();
      setSubjects(data.subjects || []);
    } catch {
      // non-fatal
    }
  }, []);

  const fetchAssignments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (subjectFilter) params.subjectId = subjectFilter;
      if (searchTerm) params.search = searchTerm;
      if (statusFilter) params.status = statusFilter;
      const data = await getTeacherCoursework(params);
      setAssignments(data.assignments || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, searchTerm, statusFilter]);

  useEffect(() => { fetchSubjects(); }, [fetchSubjects]);
  useEffect(() => { fetchAssignments(); }, [fetchAssignments]);

  // ── Open Create Modal ─────────────────────────────
  const handleOpenCreate = () => {
    setEditItem(null);
    setFormTitle('');
    setFormDescription('');
    setFormSubjectId(subjects[0]?._id || '');
    setFormDueDate('');
    setFormMaxMarks('100');
    setModalError('');
    setShowModal(true);
  };

  // ── Open Edit Modal ───────────────────────────────
  const handleOpenEdit = (item) => {
    setEditItem(item);
    setFormTitle(item.title);
    setFormDescription(item.description || '');
    setFormSubjectId(item.subject?._id || '');
    setFormDueDate(item.dueDate ? new Date(item.dueDate).toISOString().slice(0, 16) : '');
    setFormMaxMarks(String(item.maxMarks));
    setModalError('');
    setShowModal(true);
  };

  // ── Submit Create / Edit ──────────────────────────
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    if (!formTitle.trim()) { setModalError('Title is required'); return; }
    if (!formDueDate) { setModalError('Due date is required'); return; }
    if (!formMaxMarks || Number(formMaxMarks) < 1) { setModalError('Max marks must be at least 1'); return; }

    try {
      setSubmitting(true);
      if (editItem) {
        await updateTeacherCoursework(editItem._id, {
          title: formTitle,
          description: formDescription,
          dueDate: formDueDate,
          maxMarks: Number(formMaxMarks),
        });
        setSuccessMsg('Assignment updated successfully.');
      } else {
        if (!formSubjectId) { setModalError('Please select a subject'); setSubmitting(false); return; }
        await createTeacherCoursework({
          title: formTitle,
          description: formDescription,
          subjectId: formSubjectId,
          dueDate: formDueDate,
          maxMarks: Number(formMaxMarks),
        });
        setSuccessMsg('Assignment created successfully.');
      }
      setShowModal(false);
      setTimeout(() => setSuccessMsg(''), 4000);
      fetchAssignments();
    } catch (err) {
      setModalError(err.response?.data?.message || err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Delete ────────────────────────────────────────
  const handleConfirmDelete = async () => {
    if (!confirmData.item?._id) return;
    try {
      await deleteTeacherCoursework(confirmData.item._id);
      setConfirmData({ isOpen: false, item: null });
      setSuccessMsg('Assignment deleted successfully.');
      setTimeout(() => setSuccessMsg(''), 4000);
      fetchAssignments();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete assignment');
      setConfirmData({ isOpen: false, item: null });
    }
  };

  // ── View Submissions ──────────────────────────────
  const handleViewSubmissions = async (assignment) => {
    setViewSubmissions(assignment);
    setSubsLoading(true);
    try {
      const data = await getCourseworkSubmissions(assignment._id);
      setSubmissions(data.submissions || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load submissions');
    } finally {
      setSubsLoading(false);
    }
  };

  // ── Open Grade Modal ──────────────────────────────
  const handleOpenGrade = (sub) => {
    setGradeModal(sub);
    setGradeMarks(sub.marksObtained != null ? String(sub.marksObtained) : '');
    setGradeFeedback(sub.feedback || '');
    setGradeError('');
  };

  // ── Submit Grade ──────────────────────────────────
  const handleGradeSubmit = async (e) => {
    e.preventDefault();
    setGradeError('');

    if (gradeMarks === '') { setGradeError('Marks are required'); return; }
    const marks = Number(gradeMarks);
    if (isNaN(marks) || marks < 0) { setGradeError('Marks must be a non-negative number'); return; }
    if (viewSubmissions && marks > viewSubmissions.maxMarks) {
      setGradeError(`Marks cannot exceed ${viewSubmissions.maxMarks}`);
      return;
    }

    try {
      setGrading(true);
      await gradeCourseworkSubmission(viewSubmissions._id, gradeModal._id, {
        marksObtained: marks,
        feedback: gradeFeedback,
      });
      setGradeModal(null);
      setSuccessMsg('Submission graded successfully.');
      setTimeout(() => setSuccessMsg(''), 4000);
      // Refresh submissions list
      handleViewSubmissions(viewSubmissions);
    } catch (err) {
      setGradeError(err.response?.data?.message || err.message || 'Failed to grade submission');
    } finally {
      setGrading(false);
    }
  };

  // ── Helpers ───────────────────────────────────────
  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  const formatDateTime = (d) => d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
  const isPastDue = (d) => d ? new Date(d) < new Date() : false;

  const statusBadge = (item) => {
    if (!item.isActive) return <span className="status-badge inactive"><span className="status-dot" /> Inactive</span>;
    if (isPastDue(item.dueDate)) return <span className="status-badge" style={{ backgroundColor: '#fff7ed', color: '#9a3412' }}><Clock size={12} /> Past Due</span>;
    return <span className="status-badge active"><span className="status-dot" /> Active</span>;
  };

  const submissionStatusBadge = (s) => {
    if (s.status === 'graded') return <span className="status-badge active"><CheckCircle2 size={12} /> Graded</span>;
    if (s.status === 'late') return <span className="status-badge" style={{ backgroundColor: '#fff7ed', color: '#9a3412' }}><Clock size={12} /> Late</span>;
    return <span className="status-badge" style={{ backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info-text)' }}><Send size={12} /> Submitted</span>;
  };

  // ── SUBMISSIONS VIEW ──────────────────────────────
  if (viewSubmissions) {
    return (
      <div className="admin-dashboard-layout">
        <TeacherSidebar />
        <div className="admin-main">
          <Header title="Student Submissions" />
          <main className="admin-content-area">
            <div className="mgmt-container">
              <div className="mgmt-header">
                <div className="mgmt-title-group">
                  <h2>{viewSubmissions.title}</h2>
                  <p>
                    {viewSubmissions.subject?.subjectName} ({viewSubmissions.subject?.subjectCode})
                    &nbsp;·&nbsp;Due: {formatDate(viewSubmissions.dueDate)}
                    &nbsp;·&nbsp;Max Marks: {viewSubmissions.maxMarks}
                  </p>
                </div>
                <button type="button" className="btn-secondary" onClick={() => setViewSubmissions(null)}>
                  ← Back to Assignments
                </button>
              </div>

              {successMsg && (
                <div style={{ padding: '0.85rem 1.25rem', backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)', borderRadius: 'var(--radius-md)', border: '1px solid #a7f3d0', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                  <CheckCircle2 size={16} /> <span>{successMsg}</span>
                </div>
              )}

              <div className="mgmt-card">
                <div className="table-responsive">
                  <table className="mgmt-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Submitted At</th>
                        <th>Status</th>
                        <th>Marks</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subsLoading ? (
                        <tr className="table-loading-row"><td colSpan="5">Loading submissions...</td></tr>
                      ) : submissions.length === 0 ? (
                        <tr>
                          <td colSpan="5">
                            <div className="table-empty-state">
                              <ClipboardList size={40} strokeWidth={1.5} />
                              <h4>No submissions yet</h4>
                              <p>No students have submitted their work for this assignment.</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        submissions.map((sub) => (
                          <tr key={sub._id}>
                            <td>
                              <div className="user-cell">
                                <div className="user-cell__avatar">{sub.student?.fullName?.charAt(0)?.toUpperCase() || 'S'}</div>
                                <div className="user-cell__details">
                                  <span className="user-cell__name">{sub.student?.fullName}</span>
                                  <span className="user-cell__email">{sub.student?.email}</span>
                                </div>
                              </div>
                            </td>
                            <td style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>{formatDateTime(sub.submittedAt)}</td>
                            <td>{submissionStatusBadge(sub)}</td>
                            <td style={{ fontWeight: 600 }}>
                              {sub.marksObtained != null ? `${sub.marksObtained} / ${viewSubmissions.maxMarks}` : '—'}
                            </td>
                            <td>
                              <div className="actions-cell">
                                <button type="button" className="btn-icon" title="View submission" onClick={() => handleOpenGrade(sub)}>
                                  <Eye size={15} />
                                </button>
                                <button type="button" className="btn-icon success" title="Grade submission" onClick={() => handleOpenGrade(sub)}>
                                  <Star size={15} />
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
                  <span>Total Submissions: {submissions.length}</span>
                </div>
              </div>
            </div>

            {/* Grade Modal */}
            {gradeModal && (
              <div className="modal-backdrop">
                <div className="modal-card">
                  <div className="modal-header">
                    <h3>Grade Submission — {gradeModal.student?.fullName}</h3>
                    <button type="button" className="modal-close-btn" onClick={() => setGradeModal(null)}><X size={18} /></button>
                  </div>
                  <form onSubmit={handleGradeSubmit}>
                    <div className="modal-body">
                      {gradeError && (
                        <div className="error-banner"><AlertCircle size={16} /><span>{gradeError}</span></div>
                      )}

                      <div className="form-field">
                        <label>Student Work</label>
                        <div style={{ padding: '0.85rem', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', maxHeight: '200px', overflowY: 'auto', whiteSpace: 'pre-wrap' }}>
                          {gradeModal.submissionText}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        <span>Submitted: {formatDateTime(gradeModal.submittedAt)}</span>
                        <span>·</span>
                        <span>Status: {gradeModal.status}</span>
                      </div>

                      <div className="form-field">
                        <label>Marks Obtained (out of {viewSubmissions.maxMarks}) *</label>
                        <input
                          type="number"
                          className="form-input"
                          min="0"
                          max={viewSubmissions.maxMarks}
                          step="0.5"
                          required
                          value={gradeMarks}
                          onChange={(e) => setGradeMarks(e.target.value)}
                        />
                      </div>

                      <div className="form-field">
                        <label>Feedback</label>
                        <textarea
                          className="form-input"
                          rows="3"
                          placeholder="Provide constructive feedback to the student..."
                          value={gradeFeedback}
                          onChange={(e) => setGradeFeedback(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn-secondary" onClick={() => setGradeModal(null)}>Cancel</button>
                      <button type="submit" className="btn-primary" disabled={grading}>
                        {grading ? 'Saving...' : 'Save Grade'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    );
  }

  // ── MAIN ASSIGNMENTS LIST ─────────────────────────
  return (
    <div className="admin-dashboard-layout">
      <TeacherSidebar />
      <div className="admin-main">
        <Header title="Assignments & Coursework" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Coursework Assignments</h2>
                <p>Create, manage, and evaluate student assignments for your subjects</p>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={handleOpenCreate}
                disabled={subjects.length === 0}
                title={subjects.length === 0 ? 'You need assigned subjects to create assignments' : 'Create Assignment'}
              >
                <Plus size={16} /> New Assignment
              </button>
            </div>

            {successMsg && (
              <div style={{ padding: '0.85rem 1.25rem', backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)', borderRadius: 'var(--radius-md)', border: '1px solid #a7f3d0', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <CheckCircle2 size={16} /> <span>{successMsg}</span>
              </div>
            )}

            {error && (
              <div className="error-banner"><AlertCircle size={16} /><span>{error}</span></div>
            )}

            {subjects.length === 0 && !loading && (
              <div style={{ padding: '1.25rem 1.5rem', backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning-text)', border: '1px solid #fde68a', borderRadius: 'var(--radius-lg)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                <strong>No Active Subject Assignments:</strong> You cannot create assignments until subjects are assigned to your profile.
              </div>
            )}

            <div className="mgmt-card">
              <div className="mgmt-controls">
                <div className="search-input-wrapper">
                  <Search size={16} className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search assignments by title..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="control-input"
                  />
                </div>
                <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className="control-select">
                  <option value="">All Subjects</option>
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>{s.subjectName} ({s.subjectCode})</option>
                  ))}
                </select>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="control-select">
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="table-responsive">
                <table className="mgmt-table">
                  <thead>
                    <tr>
                      <th>Assignment</th>
                      <th>Subject</th>
                      <th>Due Date</th>
                      <th>Marks</th>
                      <th>Submissions</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr className="table-loading-row"><td colSpan="7">Loading assignments...</td></tr>
                    ) : assignments.length === 0 ? (
                      <tr>
                        <td colSpan="7">
                          <div className="table-empty-state">
                            <FileCheck2 size={40} strokeWidth={1.5} />
                            <h4>No assignments created</h4>
                            <p>{searchTerm || subjectFilter || statusFilter
                              ? 'No assignments match your search filters.'
                              : 'Create your first assignment to get started.'}</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      assignments.map((item) => (
                        <tr key={item._id}>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', maxWidth: '300px' }}>
                              <strong style={{ color: 'var(--color-text)', fontSize: '0.92rem' }}>{item.title}</strong>
                              {item.description && (
                                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', lineHeight: 1.3 }}>
                                  {item.description.length > 80 ? item.description.slice(0, 80) + '…' : item.description}
                                </span>
                              )}
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>{item.subject?.subjectName || 'Subject'}</span>
                              <span style={{ fontFamily: 'monospace', color: 'var(--primary-700)', fontWeight: 600, fontSize: '0.8rem' }}>
                                {item.subject?.subjectCode || ''}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: isPastDue(item.dueDate) ? '#dc2626' : 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                              <Calendar size={14} />
                              <span>{formatDate(item.dueDate)}</span>
                            </div>
                          </td>
                          <td style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.maxMarks}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                              <Users size={14} />
                              <span>{item.gradedCount || 0} / {item.totalSubmissions || 0}</span>
                            </div>
                          </td>
                          <td>{statusBadge(item)}</td>
                          <td>
                            <div className="actions-cell">
                              <button type="button" className="btn-icon" title="View submissions" onClick={() => handleViewSubmissions(item)}>
                                <Eye size={15} />
                              </button>
                              <button type="button" className="btn-icon" title="Edit assignment" onClick={() => handleOpenEdit(item)}>
                                <Edit2 size={15} />
                              </button>
                              <button type="button" className="btn-icon danger" title="Delete assignment" onClick={() => setConfirmData({ isOpen: true, item })}>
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
                <span>Total Assignments: {assignments.length}</span>
              </div>
            </div>
          </div>

          {/* Create / Edit Modal */}
          {showModal && (
            <div className="modal-backdrop">
              <div className="modal-card">
                <div className="modal-header">
                  <h3>{editItem ? 'Edit Assignment' : 'Create New Assignment'}</h3>
                  <button type="button" className="modal-close-btn" onClick={() => setShowModal(false)}><X size={18} /></button>
                </div>
                <form onSubmit={handleFormSubmit}>
                  <div className="modal-body">
                    {modalError && (
                      <div className="error-banner"><AlertCircle size={16} /><span>{modalError}</span></div>
                    )}

                    <div className="form-field">
                      <label>Assignment Title *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Lab Report: Binary Search Implementation"
                        required
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                      />
                    </div>

                    {!editItem && (
                      <div className="form-field">
                        <label>Subject *</label>
                        <select className="form-input" required value={formSubjectId} onChange={(e) => setFormSubjectId(e.target.value)}>
                          <option value="">Select a subject...</option>
                          {subjects.map((s) => (
                            <option key={s._id} value={s._id}>{s.subjectName} ({s.subjectCode})</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <div className="form-field" style={{ flex: 1 }}>
                        <label>Due Date *</label>
                        <input
                          type="datetime-local"
                          className="form-input"
                          required
                          value={formDueDate}
                          onChange={(e) => setFormDueDate(e.target.value)}
                        />
                      </div>
                      <div className="form-field" style={{ flex: 1 }}>
                        <label>Maximum Marks *</label>
                        <input
                          type="number"
                          className="form-input"
                          min="1"
                          max="1000"
                          required
                          value={formMaxMarks}
                          onChange={(e) => setFormMaxMarks(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <label>Description / Instructions</label>
                      <textarea
                        className="form-input"
                        rows="4"
                        placeholder="Provide detailed instructions for the assignment..."
                        value={formDescription}
                        onChange={(e) => setFormDescription(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                    <button type="submit" className="btn-primary" disabled={submitting}>
                      {submitting ? 'Processing...' : editItem ? 'Save Changes' : 'Create Assignment'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <ConfirmDialog
            isOpen={confirmData.isOpen}
            danger={true}
            confirmText="Delete Assignment"
            title="Delete Assignment"
            message={`Are you sure you want to permanently delete "${confirmData.item?.title}"? All related student submissions will also be removed.`}
            onConfirm={handleConfirmDelete}
            onCancel={() => setConfirmData({ isOpen: false, item: null })}
          />
        </main>
      </div>
    </div>
  );
};

export default TeacherAssignments;
