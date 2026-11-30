import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import StudentSidebar from './StudentSidebar.jsx';
import {
  getStudentAssignments,
  getStudentEnrolledSubjects,
  submitStudentCoursework,
  updateStudentSubmission,
} from '../api/courseworkApi.js';
import {
  Search,
  FileCheck2,
  AlertCircle,
  X,
  Calendar,
  CheckCircle2,
  Clock,
  ClipboardList,
  Send,
  BookOpen,
  Eye,
  Star,
} from 'lucide-react';
import './UserManagement.css';

const StudentAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');

  // Submit Modal
  const [submitModal, setSubmitModal] = useState(null); // assignment object
  const [submissionText, setSubmissionText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // View Detail Modal
  const [detailModal, setDetailModal] = useState(null);

  const fetchSubjects = useCallback(async () => {
    try {
      const data = await getStudentEnrolledSubjects();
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
      const data = await getStudentAssignments(params);
      setAssignments(data.assignments || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, searchTerm]);

  useEffect(() => { fetchSubjects(); }, [fetchSubjects]);
  useEffect(() => { fetchAssignments(); }, [fetchAssignments]);

  // ── Open submit modal ─────────────────────────────
  const handleOpenSubmit = (assignment) => {
    setSubmitModal(assignment);
    setSubmissionText('');
    setIsEditing(false);
    setModalError('');
  };

  // ── Open edit modal for existing submission ───────
  const handleOpenEdit = (assignment) => {
    setSubmitModal(assignment);
    setSubmissionText(assignment.mySubmission?.submissionText || '');
    setIsEditing(true);
    setModalError('');
  };

  // ── Submit or update ──────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    if (!submissionText.trim()) {
      setModalError('Submission text is required');
      return;
    }

    try {
      setSubmitting(true);
      if (isEditing) {
        await updateStudentSubmission(submitModal._id, { submissionText });
        setSuccessMsg('Submission updated successfully.');
      } else {
        await submitStudentCoursework(submitModal._id, { submissionText });
        setSuccessMsg('Coursework submitted successfully.');
      }
      setSubmitModal(null);
      setTimeout(() => setSuccessMsg(''), 4000);
      fetchAssignments();
    } catch (err) {
      setModalError(err.response?.data?.message || err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  // ── View details ──────────────────────────────────
  const handleViewDetail = (assignment) => {
    setDetailModal(assignment);
  };

  // ── Helpers ───────────────────────────────────────
  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  const formatDateTime = (d) => d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
  const isPastDue = (d) => d ? new Date(d) < new Date() : false;

  const dueBadge = (d) => {
    if (isPastDue(d)) {
      return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#dc2626', fontSize: '0.82rem' }}><Clock size={13} /> Past Due</span>;
    }
    return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}><Calendar size={13} /> {formatDate(d)}</span>;
  };

  const myStatusBadge = (sub) => {
    if (!sub) return <span className="status-badge" style={{ backgroundColor: '#f3f4f6', color: '#6b7280' }}>Not Submitted</span>;
    if (sub.status === 'graded') return <span className="status-badge active"><CheckCircle2 size={12} /> Graded — {sub.marksObtained != null ? sub.marksObtained : '—'}</span>;
    if (sub.status === 'late') return <span className="status-badge" style={{ backgroundColor: '#fff7ed', color: '#9a3412' }}><Clock size={12} /> Late Submission</span>;
    return <span className="status-badge" style={{ backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info-text)' }}><Send size={12} /> Submitted</span>;
  };

  return (
    <div className="admin-dashboard-layout">
      <StudentSidebar />
      <div className="admin-main">
        <Header title="My Assignments" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Assignments & Coursework</h2>
                <p>View assignments, submit your work, and track your grades</p>
              </div>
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
                <strong>No Enrolled Subjects:</strong> You are not enrolled in any subjects yet. Contact your administrator.
              </div>
            )}

            <div className="mgmt-card">
              <div className="mgmt-controls">
                <div className="search-input-wrapper">
                  <Search size={16} className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search assignments..."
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
              </div>

              <div className="table-responsive">
                <table className="mgmt-table">
                  <thead>
                    <tr>
                      <th>Assignment</th>
                      <th>Subject</th>
                      <th>Due Date</th>
                      <th>Max Marks</th>
                      <th>My Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr className="table-loading-row"><td colSpan="6">Loading assignments...</td></tr>
                    ) : assignments.length === 0 ? (
                      <tr>
                        <td colSpan="6">
                          <div className="table-empty-state">
                            <ClipboardList size={40} strokeWidth={1.5} />
                            <h4>No assignments available</h4>
                            <p>{searchTerm || subjectFilter
                              ? 'No assignments match your search filters.'
                              : 'No assignments have been posted for your enrolled subjects yet.'}</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      assignments.map((item) => {
                        const hasSub = !!item.mySubmission;
                        const isGraded = item.mySubmission?.status === 'graded';

                        return (
                          <tr key={item._id}>
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', maxWidth: '300px' }}>
                                <strong style={{ color: 'var(--color-text)', fontSize: '0.92rem' }}>{item.title}</strong>
                                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem' }}>
                                  by {item.teacher?.fullName || 'Teacher'}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>{item.subject?.subjectName}</span>
                                <span style={{ fontFamily: 'monospace', color: 'var(--primary-700)', fontWeight: 600, fontSize: '0.8rem' }}>
                                  {item.subject?.subjectCode}
                                </span>
                              </div>
                            </td>
                            <td>{dueBadge(item.dueDate)}</td>
                            <td style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.maxMarks}</td>
                            <td>{myStatusBadge(item.mySubmission)}</td>
                            <td>
                              <div className="actions-cell">
                                <button type="button" className="btn-icon" title="View details" onClick={() => handleViewDetail(item)}>
                                  <Eye size={15} />
                                </button>
                                {!hasSub && (
                                  <button type="button" className="btn-icon success" title="Submit work" onClick={() => handleOpenSubmit(item)}>
                                    <Send size={15} />
                                  </button>
                                )}
                                {hasSub && !isGraded && (
                                  <button type="button" className="btn-icon" title="Edit submission" onClick={() => handleOpenEdit(item)}>
                                    <BookOpen size={15} />
                                  </button>
                                )}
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
                <span>Total Assignments: {assignments.length}</span>
              </div>
            </div>
          </div>

          {/* Submit / Edit Modal */}
          {submitModal && (
            <div className="modal-backdrop">
              <div className="modal-card">
                <div className="modal-header">
                  <h3>{isEditing ? 'Edit Submission' : 'Submit Coursework'}</h3>
                  <button type="button" className="modal-close-btn" onClick={() => setSubmitModal(null)}><X size={18} /></button>
                </div>
                <form onSubmit={handleSubmit}>
                  <div className="modal-body">
                    {modalError && (
                      <div className="error-banner"><AlertCircle size={16} /><span>{modalError}</span></div>
                    )}

                    <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', marginBottom: '0.5rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--color-text)', marginBottom: '0.25rem' }}>{submitModal.title}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        {submitModal.subject?.subjectName} · Due: {formatDate(submitModal.dueDate)} · Max Marks: {submitModal.maxMarks}
                      </div>
                      {isPastDue(submitModal.dueDate) && (
                        <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#dc2626', fontWeight: 600 }}>
                          ⚠ This assignment is past due. Your submission will be marked as late.
                        </div>
                      )}
                    </div>

                    <div className="form-field">
                      <label>Your Work / Answer *</label>
                      <textarea
                        className="form-input"
                        rows="8"
                        placeholder="Enter your coursework submission here..."
                        required
                        value={submissionText}
                        onChange={(e) => setSubmissionText(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn-secondary" onClick={() => setSubmitModal(null)}>Cancel</button>
                    <button type="submit" className="btn-primary" disabled={submitting}>
                      {submitting ? 'Submitting...' : isEditing ? 'Update Submission' : 'Submit Work'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Detail View Modal */}
          {detailModal && (
            <div className="modal-backdrop">
              <div className="modal-card">
                <div className="modal-header">
                  <h3>Assignment Details</h3>
                  <button type="button" className="modal-close-btn" onClick={() => setDetailModal(null)}><X size={18} /></button>
                </div>
                <div className="modal-body">
                  <div className="form-field">
                    <label>Title</label>
                    <div style={{ fontSize: '0.95rem', fontWeight: 600 }}>{detailModal.title}</div>
                  </div>
                  <div className="form-field">
                    <label>Subject</label>
                    <div style={{ fontSize: '0.88rem' }}>{detailModal.subject?.subjectName} ({detailModal.subject?.subjectCode})</div>
                  </div>
                  <div className="form-field">
                    <label>Teacher</label>
                    <div style={{ fontSize: '0.88rem' }}>{detailModal.teacher?.fullName}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '2rem' }}>
                    <div className="form-field">
                      <label>Due Date</label>
                      <div style={{ fontSize: '0.88rem' }}>{formatDateTime(detailModal.dueDate)}</div>
                    </div>
                    <div className="form-field">
                      <label>Max Marks</label>
                      <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{detailModal.maxMarks}</div>
                    </div>
                  </div>
                  {detailModal.description && (
                    <div className="form-field">
                      <label>Instructions</label>
                      <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', whiteSpace: 'pre-wrap' }}>
                        {detailModal.description}
                      </div>
                    </div>
                  )}

                  {detailModal.mySubmission && (
                    <>
                      <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '0.75rem 0' }} />
                      <div className="form-field">
                        <label>My Submission</label>
                        <div style={{ padding: '0.75rem', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', whiteSpace: 'pre-wrap' }}>
                          {detailModal.mySubmission.submissionText || '(View full submission)'}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '2rem', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        <span>Status: <strong>{detailModal.mySubmission.status}</strong></span>
                        {detailModal.mySubmission.marksObtained != null && (
                          <span>Marks: <strong>{detailModal.mySubmission.marksObtained} / {detailModal.maxMarks}</strong></span>
                        )}
                      </div>
                      {detailModal.mySubmission.status === 'graded' && detailModal.mySubmission.feedback && (
                        <div className="form-field" style={{ marginTop: '0.5rem' }}>
                          <label>Teacher Feedback</label>
                          <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-info-bg)', border: '1px solid #93c5fd', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', whiteSpace: 'pre-wrap' }}>
                            {detailModal.mySubmission.feedback}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn-secondary" onClick={() => setDetailModal(null)}>Close</button>
                  {!detailModal.mySubmission && (
                    <button type="button" className="btn-primary" onClick={() => { setDetailModal(null); handleOpenSubmit(detailModal); }}>
                      <Send size={14} /> Submit Work
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default StudentAssignments;
