import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import TeacherSidebar from './TeacherSidebar.jsx';
import { getTeacherMySubjects } from '../api/adminApi.js';
import {
  createAttendanceSession,
  getTeacherAttendanceSessions,
  getSessionRegister,
  saveAttendanceRecords,
  updateAttendanceRecords,
  getTeacherAttendanceSummary,
} from '../api/attendanceApi.js';
import {
  CalendarCheck2,
  Plus,
  Search,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  Users,
  BarChart3,
  History,
  Save,
  ArrowLeft,
  X,
  Calendar,
} from 'lucide-react';
import './UserManagement.css';
import './StatCards.css';

const TeacherAttendance = () => {
  const [activeTab, setActiveTab] = useState('sessions'); // 'sessions' | 'summary'
  const [subjects, setSubjects] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  // History Filters
  const [subjectFilter, setSubjectFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Create Session Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formSubjectId, setFormSubjectId] = useState('');
  const [formDate, setFormDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [formSessionName, setFormSessionName] = useState('');
  const [formTopic, setFormTopic] = useState('');
  const [creating, setCreating] = useState(false);
  const [modalError, setModalError] = useState('');

  // Active Register View
  const [activeSession, setActiveSession] = useState(null);
  const [roster, setRoster] = useState([]);
  const [hasExistingRecords, setHasExistingRecords] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [savingRegister, setSavingRegister] = useState(false);
  const [attendanceDraft, setAttendanceDraft] = useState({}); // { [studentId]: { status, remarks } }

  // Summary View
  const [summaryData, setSummaryData] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const fetchSubjects = useCallback(async () => {
    try {
      const data = await getTeacherMySubjects();
      setSubjects(data.subjects || []);
    } catch {
      // non-fatal
    }
  }, []);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (subjectFilter) params.subjectId = subjectFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (searchTerm) params.search = searchTerm;
      const data = await getTeacherAttendanceSessions(params);
      setSessions(data.sessions || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load attendance sessions');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, startDate, endDate, searchTerm]);

  const fetchSummary = useCallback(async () => {
    setSummaryLoading(true);
    setError(null);
    try {
      const params = {};
      if (subjectFilter) params.subjectId = subjectFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const data = await getTeacherAttendanceSummary(params);
      setSummaryData(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load attendance summary');
    } finally {
      setSummaryLoading(false);
    }
  }, [subjectFilter, startDate, endDate]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  useEffect(() => {
    if (activeTab === 'sessions') {
      fetchSessions();
    } else {
      fetchSummary();
    }
  }, [activeTab, fetchSessions, fetchSummary]);

  const openSessionRegister = async (sessionObj) => {
    setActiveSession(sessionObj);
    setRegisterLoading(true);
    setError(null);
    setStudentSearch('');
    try {
      const data = await getSessionRegister(sessionObj._id);
      setRoster(data.roster || []);
      setHasExistingRecords(!!data.hasExistingRecords);
      const draft = {};
      (data.roster || []).forEach((item) => {
        draft[item.student._id] = {
          status: item.status || 'present',
          remarks: item.remarks || '',
        };
      });
      setAttendanceDraft(draft);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load session register');
      setActiveSession(null);
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setFormSubjectId(subjects[0]?._id || '');
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormSessionName('');
    setFormTopic('');
    setModalError('');
    setShowCreateModal(true);
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    setModalError('');

    if (!formSubjectId) {
      setModalError('Please select a subject');
      return;
    }
    if (!formDate) {
      setModalError('Please select an attendance date');
      return;
    }
    if (!formSessionName.trim()) {
      setModalError('Session / Period name is required');
      return;
    }

    try {
      setCreating(true);
      const created = await createAttendanceSession({
        subjectId: formSubjectId,
        attendanceDate: formDate,
        sessionName: formSessionName.trim(),
        topic: formTopic.trim(),
      });
      setShowCreateModal(false);
      setSuccessMsg('Attendance session created. Mark student attendance below.');
      setTimeout(() => setSuccessMsg(''), 4000);
      await openSessionRegister(created);
    } catch (err) {
      setModalError(err.response?.data?.message || err.message || 'Failed to create session');
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = (studentId, status) => {
    setAttendanceDraft((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { remarks: '' }),
        status,
      },
    }));
  };

  const handleRemarksChange = (studentId, remarks) => {
    setAttendanceDraft((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { status: 'present' }),
        remarks,
      },
    }));
  };

  const handleMarkAll = (status) => {
    setAttendanceDraft((prev) => {
      const next = { ...prev };
      roster.forEach((item) => {
        next[item.student._id] = {
          ...(next[item.student._id] || { remarks: '' }),
          status,
        };
      });
      return next;
    });
  };

  const handleSaveRegister = async () => {
    if (!activeSession || roster.length === 0) return;
    setError(null);

    const records = roster.map((item) => ({
      studentId: item.student._id,
      status: attendanceDraft[item.student._id]?.status || 'present',
      remarks: attendanceDraft[item.student._id]?.remarks || '',
    }));

    try {
      setSavingRegister(true);
      if (hasExistingRecords) {
        await updateAttendanceRecords(activeSession._id, records);
        setSuccessMsg('Attendance records updated successfully.');
      } else {
        await saveAttendanceRecords(activeSession._id, records);
        setHasExistingRecords(true);
        setSuccessMsg('Attendance records saved successfully.');
      }
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save attendance');
    } finally {
      setSavingRegister(false);
    }
  };

  const formatUtcDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };

  const filteredRoster = roster.filter((item) => {
    if (!studentSearch.trim()) return true;
    const q = studentSearch.trim().toLowerCase();
    return (
      item.student.fullName?.toLowerCase().includes(q) ||
      item.student.email?.toLowerCase().includes(q)
    );
  });

  // ── ACTIVE SESSION REGISTER VIEW ───────────────────
  if (activeSession) {
    const presentTotal = roster.filter((r) => attendanceDraft[r.student._id]?.status === 'present').length;
    const absentTotal = roster.filter((r) => attendanceDraft[r.student._id]?.status === 'absent').length;
    const lateTotal = roster.filter((r) => attendanceDraft[r.student._id]?.status === 'late').length;

    return (
      <div className="admin-dashboard-layout">
        <TeacherSidebar />
        <div className="admin-main">
          <Header title="Attendance Register" />
          <main className="admin-content-area">
            <div className="mgmt-container">
              <div className="mgmt-header">
                <div className="mgmt-title-group">
                  <h2>
                    {activeSession.subject?.subjectName} ({activeSession.subject?.subjectCode}) — {activeSession.sessionName}
                  </h2>
                  <p>
                    Date: {formatUtcDate(activeSession.attendanceDate)}
                    {activeSession.topic ? ` · Topic: ${activeSession.topic}` : ''}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setActiveSession(null);
                      fetchSessions();
                    }}
                  >
                    <ArrowLeft size={16} /> Back to Sessions
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={handleSaveRegister}
                    disabled={savingRegister || roster.length === 0}
                  >
                    <Save size={16} />
                    {savingRegister ? 'Saving...' : hasExistingRecords ? 'Update Attendance' : 'Save Attendance'}
                  </button>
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

              <div className="stat-cards-grid" style={{ marginBottom: 0 }}>
                <div className="stat-card-modern">
                  <div className="stat-card-modern__body">
                    <span className="stat-card-modern__value">{roster.length}</span>
                    <span className="stat-card-modern__label">Enrolled Students</span>
                  </div>
                </div>
                <div className="stat-card-modern">
                  <div className="stat-card-modern__body">
                    <span className="stat-card-modern__value" style={{ color: 'var(--color-success)' }}>{presentTotal}</span>
                    <span className="stat-card-modern__label">Present</span>
                  </div>
                </div>
                <div className="stat-card-modern">
                  <div className="stat-card-modern__body">
                    <span className="stat-card-modern__value" style={{ color: 'var(--color-danger)' }}>{absentTotal}</span>
                    <span className="stat-card-modern__label">Absent</span>
                  </div>
                </div>
                <div className="stat-card-modern">
                  <div className="stat-card-modern__body">
                    <span className="stat-card-modern__value" style={{ color: 'var(--color-warning)' }}>{lateTotal}</span>
                    <span className="stat-card-modern__label">Late</span>
                  </div>
                </div>
              </div>

              <div className="mgmt-card">
                <div className="mgmt-controls">
                  <div className="search-input-wrapper">
                    <Search size={16} className="search-icon" />
                    <input
                      type="text"
                      placeholder="Search enrolled student by name or email..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="control-input"
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="button" className="btn-secondary" onClick={() => handleMarkAll('present')}>
                      Mark All Present
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => handleMarkAll('absent')}>
                      Mark All Absent
                    </button>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="mgmt-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Attendance Status</th>
                        <th>Remarks (Optional)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registerLoading ? (
                        <tr className="table-loading-row"><td colSpan="3">Loading enrolled students...</td></tr>
                      ) : filteredRoster.length === 0 ? (
                        <tr>
                          <td colSpan="3">
                            <div className="table-empty-state">
                              <Users size={40} strokeWidth={1.5} />
                              <h4>No enrolled students found</h4>
                              <p>
                                {studentSearch
                                  ? 'No enrolled students match your search.'
                                  : 'No active students are currently enrolled in this subject.'}
                              </p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredRoster.map((item) => {
                          const sid = item.student._id;
                          const currentStatus = attendanceDraft[sid]?.status || 'present';
                          const currentRemarks = attendanceDraft[sid]?.remarks || '';
                          return (
                            <tr key={sid}>
                              <td>
                                <div className="user-cell">
                                  <div className="user-cell__avatar">
                                    {item.student.fullName?.charAt(0)?.toUpperCase() || 'S'}
                                  </div>
                                  <div className="user-cell__details">
                                    <span className="user-cell__name">{item.student.fullName}</span>
                                    <span className="user-cell__email">{item.student.email}</span>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                                  {[
                                    { key: 'present', label: 'Present', bg: 'var(--color-success-bg)', color: 'var(--color-success-text)', border: '#a7f3d0' },
                                    { key: 'absent', label: 'Absent', bg: 'var(--color-danger-bg)', color: 'var(--color-danger-text)', border: '#fecaca' },
                                    { key: 'late', label: 'Late', bg: 'var(--color-warning-bg)', color: 'var(--color-warning-text)', border: '#fde68a' },
                                  ].map((opt) => {
                                    const active = currentStatus === opt.key;
                                    return (
                                      <button
                                        key={opt.key}
                                        type="button"
                                        onClick={() => handleStatusChange(sid, opt.key)}
                                        style={{
                                          padding: '0.35rem 0.75rem',
                                          borderRadius: '9999px',
                                          fontSize: '0.78rem',
                                          fontWeight: 600,
                                          cursor: 'pointer',
                                          border: `1px solid ${active ? opt.border : 'var(--color-border)'}`,
                                          backgroundColor: active ? opt.bg : '#ffffff',
                                          color: active ? opt.color : 'var(--color-text-muted)',
                                          transition: 'all 150ms ease',
                                        }}
                                      >
                                        {opt.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </td>
                              <td>
                                <input
                                  type="text"
                                  className="form-input"
                                  placeholder="Optional note..."
                                  value={currentRemarks}
                                  onChange={(e) => handleRemarksChange(sid, e.target.value)}
                                  style={{ maxWidth: '280px', padding: '0.4rem 0.65rem', fontSize: '0.84rem' }}
                                />
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="mgmt-pagination">
                  <span>Showing {filteredRoster.length} of {roster.length} enrolled students</span>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ── MAIN ATTENDANCE SESSIONS & SUMMARY VIEW ─────────
  return (
    <div className="admin-dashboard-layout">
      <TeacherSidebar />
      <div className="admin-main">
        <Header title="Attendance Register" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Daily Lecture Attendance</h2>
                <p>Create sessions, mark attendance for enrolled students, and review attendance summaries</p>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={activeTab === 'sessions' ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => setActiveTab('sessions')}
                >
                  <History size={16} /> Sessions & History
                </button>
                <button
                  type="button"
                  className={activeTab === 'summary' ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => setActiveTab('summary')}
                >
                  <BarChart3 size={16} /> Attendance Summary
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleOpenCreate}
                  disabled={subjects.length === 0}
                  title={subjects.length === 0 ? 'You need assigned subjects to mark attendance' : 'New Attendance Session'}
                >
                  <Plus size={16} /> New Session
                </button>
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
                <strong>No Active Subject Assignments:</strong> You cannot take attendance until subjects are assigned to your profile.
              </div>
            )}

            {/* Shared Filters Card */}
            <div className="mgmt-card">
              <div className="mgmt-controls">
                {activeTab === 'sessions' && (
                  <div className="search-input-wrapper">
                    <Search size={16} className="search-icon" />
                    <input
                      type="text"
                      placeholder="Search by session name or topic..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="control-input"
                    />
                  </div>
                )}
                <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className="control-select">
                  <option value="">All Assigned Subjects</option>
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>{s.subjectName} ({s.subjectCode})</option>
                  ))}
                </select>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    type="date"
                    className="control-select"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    title="From Date"
                  />
                  <span style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>to</span>
                  <input
                    type="date"
                    className="control-select"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    title="To Date"
                  />
                  {(startDate || endDate || subjectFilter || searchTerm) && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setStartDate('');
                        setEndDate('');
                        setSubjectFilter('');
                        setSearchTerm('');
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {activeTab === 'sessions' ? (
                <>
                  <div className="table-responsive">
                    <table className="mgmt-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Session / Period</th>
                          <th>Subject</th>
                          <th>Present</th>
                          <th>Absent</th>
                          <th>Late</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loading ? (
                          <tr className="table-loading-row"><td colSpan="7">Loading attendance sessions...</td></tr>
                        ) : sessions.length === 0 ? (
                          <tr>
                            <td colSpan="7">
                              <div className="table-empty-state">
                                <CalendarCheck2 size={40} strokeWidth={1.5} />
                                <h4>No attendance sessions found</h4>
                                <p>Create a new session to start recording student attendance.</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          sessions.map((s) => (
                            <tr key={s._id}>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem', color: 'var(--color-text)' }}>
                                  <Calendar size={14} />
                                  <span>{formatUtcDate(s.attendanceDate)}</span>
                                </div>
                              </td>
                              <td>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                  <strong style={{ fontSize: '0.9rem', color: 'var(--color-text)' }}>{s.sessionName}</strong>
                                  {s.topic && <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{s.topic}</span>}
                                </div>
                              </td>
                              <td>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                  <span style={{ fontWeight: 600 }}>{s.subject?.subjectName}</span>
                                  <span style={{ fontFamily: 'monospace', color: 'var(--primary-700)', fontSize: '0.78rem', fontWeight: 600 }}>
                                    {s.subject?.subjectCode}
                                  </span>
                                </div>
                              </td>
                              <td><span className="status-badge active">{s.presentCount}</span></td>
                              <td><span className="status-badge inactive">{s.absentCount}</span></td>
                              <td>
                                <span className="status-badge" style={{ backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning-text)' }}>
                                  {s.lateCount}
                                </span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="btn-secondary"
                                  style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}
                                  onClick={() => openSessionRegister(s)}
                                >
                                  {s.totalMarked > 0 ? 'View / Edit Register' : 'Mark Attendance'}
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="mgmt-pagination">
                    <span>Total Sessions: {sessions.length}</span>
                  </div>
                </>
              ) : (
                <div style={{ padding: '1.5rem' }}>
                  {summaryLoading ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--primary-600)' }}>Loading attendance summary...</div>
                  ) : !summaryData || summaryData.overall.totalSessions === 0 ? (
                    <div className="table-empty-state">
                      <BarChart3 size={40} strokeWidth={1.5} />
                      <h4>No attendance summary data</h4>
                      <p>Record attendance sessions to view subject and student percentages.</p>
                    </div>
                  ) : (
                    <>
                      <div className="stat-cards-grid">
                        <div className="stat-card-modern">
                          <div className="stat-card-modern__header">
                            <div className="stat-card-modern__icon-wrapper purple"><CalendarCheck2 size={20} /></div>
                          </div>
                          <div className="stat-card-modern__body">
                            <span className="stat-card-modern__value">{summaryData.overall.totalSessions}</span>
                            <span className="stat-card-modern__label">Total Sessions</span>
                          </div>
                        </div>
                        <div className="stat-card-modern">
                          <div className="stat-card-modern__header">
                            <div className="stat-card-modern__icon-wrapper emerald"><CheckCircle2 size={20} /></div>
                          </div>
                          <div className="stat-card-modern__body">
                            <span className="stat-card-modern__value">{summaryData.overall.attendancePercentage}%</span>
                            <span className="stat-card-modern__label">Overall Attendance Rate</span>
                          </div>
                        </div>
                        <div className="stat-card-modern">
                          <div className="stat-card-modern__header">
                            <div className="stat-card-modern__icon-wrapper rose"><XCircle size={20} /></div>
                          </div>
                          <div className="stat-card-modern__body">
                            <span className="stat-card-modern__value">{summaryData.overall.absent}</span>
                            <span className="stat-card-modern__label">Total Absences</span>
                          </div>
                        </div>
                        <div className="stat-card-modern">
                          <div className="stat-card-modern__header">
                            <div className="stat-card-modern__icon-wrapper amber"><Clock size={20} /></div>
                          </div>
                          <div className="stat-card-modern__body">
                            <span className="stat-card-modern__value">{summaryData.overall.late}</span>
                            <span className="stat-card-modern__label">Late Marks</span>
                          </div>
                        </div>
                      </div>

                      <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--color-text)' }}>
                        Subject Breakdown
                      </h3>
                      <div className="table-responsive" style={{ marginBottom: '1.5rem' }}>
                        <table className="mgmt-table">
                          <thead>
                            <tr>
                              <th>Subject</th>
                              <th>Sessions</th>
                              <th>Present</th>
                              <th>Absent</th>
                              <th>Late</th>
                              <th>Attendance %</th>
                            </tr>
                          </thead>
                          <tbody>
                            {summaryData.subjectSummaries.map((s) => (
                              <tr key={s.subject._id}>
                                <td><strong>{s.subject.subjectName}</strong> ({s.subject.subjectCode})</td>
                                <td>{s.totalSessions}</td>
                                <td>{s.present}</td>
                                <td>{s.absent}</td>
                                <td>{s.late}</td>
                                <td><strong>{s.attendancePercentage}%</strong></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--color-text)' }}>
                        Student Attendance Breakdown
                      </h3>
                      <div className="table-responsive">
                        <table className="mgmt-table">
                          <thead>
                            <tr>
                              <th>Student</th>
                              <th>Total Classes</th>
                              <th>Present</th>
                              <th>Absent</th>
                              <th>Late</th>
                              <th>Attendance %</th>
                            </tr>
                          </thead>
                          <tbody>
                            {summaryData.studentSummaries.map((st) => (
                              <tr key={st.student._id}>
                                <td>
                                  <div className="user-cell">
                                    <div className="user-cell__avatar">{st.student.fullName?.charAt(0)?.toUpperCase() || 'S'}</div>
                                    <div className="user-cell__details">
                                      <span className="user-cell__name">{st.student.fullName}</span>
                                      <span className="user-cell__email">{st.student.email}</span>
                                    </div>
                                  </div>
                                </td>
                                <td>{st.totalClasses}</td>
                                <td>{st.present}</td>
                                <td>{st.absent}</td>
                                <td>{st.late}</td>
                                <td>
                                  <span className={`status-badge ${st.attendancePercentage >= 75 ? 'active' : 'inactive'}`}>
                                    {st.attendancePercentage}%
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Create Session Modal */}
          {showCreateModal && (
            <div className="modal-backdrop">
              <div className="modal-card">
                <div className="modal-header">
                  <h3>New Attendance Session</h3>
                  <button type="button" className="modal-close-btn" onClick={() => setShowCreateModal(false)}>
                    <X size={18} />
                  </button>
                </div>
                <form onSubmit={handleCreateSession}>
                  <div className="modal-body">
                    {modalError && (
                      <div className="error-banner"><AlertCircle size={16} /><span>{modalError}</span></div>
                    )}

                    <div className="form-field">
                      <label>Assigned Subject *</label>
                      <select
                        className="form-input"
                        required
                        value={formSubjectId}
                        onChange={(e) => setFormSubjectId(e.target.value)}
                      >
                        <option value="">Select a subject...</option>
                        {subjects.map((s) => (
                          <option key={s._id} value={s._id}>{s.subjectName} ({s.subjectCode})</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <div className="form-field" style={{ flex: 1 }}>
                        <label>Attendance Date *</label>
                        <input
                          type="date"
                          className="form-input"
                          required
                          value={formDate}
                          onChange={(e) => setFormDate(e.target.value)}
                        />
                      </div>
                      <div className="form-field" style={{ flex: 1 }}>
                        <label>Session / Period *</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. Period 1 / Morning"
                          required
                          value={formSessionName}
                          onChange={(e) => setFormSessionName(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <label>Lecture Topic (Optional)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Graph Traversal Algorithms"
                        value={formTopic}
                        onChange={(e) => setFormTopic(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
                    <button type="submit" className="btn-primary" disabled={creating}>
                      {creating ? 'Creating...' : 'Create & Open Register'}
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
};

export default TeacherAttendance;
