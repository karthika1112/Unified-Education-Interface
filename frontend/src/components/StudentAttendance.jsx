import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import StudentSidebar from './StudentSidebar.jsx';
import { getStudentEnrolledSubjects } from '../api/courseworkApi.js';
import { getStudentAttendance } from '../api/attendanceApi.js';
import {
  CalendarCheck2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  BookOpen,
} from 'lucide-react';
import './UserManagement.css';
import './StatCards.css';

const StudentAttendance = () => {
  const [subjects, setSubjects] = useState([]);
  const [overallSummary, setOverallSummary] = useState({
    totalClasses: 0,
    present: 0,
    absent: 0,
    late: 0,
    attendancePercentage: 0,
  });
  const [subjectSummaries, setSubjectSummaries] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [subjectFilter, setSubjectFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchSubjects = useCallback(async () => {
    try {
      const data = await getStudentEnrolledSubjects();
      setSubjects(data.subjects || []);
    } catch {
      // non-fatal
    }
  }, []);

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (subjectFilter) params.subjectId = subjectFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const data = await getStudentAttendance(params);
      setOverallSummary(
        data.overallSummary || { totalClasses: 0, present: 0, absent: 0, late: 0, attendancePercentage: 0 }
      );
      setSubjectSummaries(data.subjectSummaries || []);
      setRecords(data.records || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load attendance records');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, startDate, endDate]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const formatUtcDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };

  const statusBadge = (status) => {
    if (status === 'present') {
      return <span className="status-badge active"><CheckCircle2 size={12} /> Present</span>;
    }
    if (status === 'late') {
      return (
        <span className="status-badge" style={{ backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning-text)' }}>
          <Clock size={12} /> Late
        </span>
      );
    }
    return <span className="status-badge inactive"><XCircle size={12} /> Absent</span>;
  };

  return (
    <div className="admin-dashboard-layout">
      <StudentSidebar />
      <div className="admin-main">
        <Header title="My Attendance" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Attendance Overview & History</h2>
                <p>Track your class attendance, subject percentages, and session records</p>
              </div>
            </div>

            {error && (
              <div className="error-banner"><AlertCircle size={16} /><span>{error}</span></div>
            )}

            {/* Overall Summary Cards */}
            <div className="stat-cards-grid" style={{ marginBottom: 0 }}>
              <div className="stat-card-modern">
                <div className="stat-card-modern__header">
                  <div className="stat-card-modern__icon-wrapper purple"><CalendarCheck2 size={22} /></div>
                </div>
                <div className="stat-card-modern__body">
                  <span className="stat-card-modern__value">{overallSummary.attendancePercentage}%</span>
                  <span className="stat-card-modern__label">Overall Attendance</span>
                </div>
              </div>
              <div className="stat-card-modern">
                <div className="stat-card-modern__header">
                  <div className="stat-card-modern__icon-wrapper blue"><BookOpen size={22} /></div>
                </div>
                <div className="stat-card-modern__body">
                  <span className="stat-card-modern__value">{overallSummary.totalClasses}</span>
                  <span className="stat-card-modern__label">Total Classes</span>
                </div>
              </div>
              <div className="stat-card-modern">
                <div className="stat-card-modern__header">
                  <div className="stat-card-modern__icon-wrapper emerald"><CheckCircle2 size={22} /></div>
                </div>
                <div className="stat-card-modern__body">
                  <span className="stat-card-modern__value">{overallSummary.present}</span>
                  <span className="stat-card-modern__label">Present</span>
                </div>
              </div>
              <div className="stat-card-modern">
                <div className="stat-card-modern__header">
                  <div className="stat-card-modern__icon-wrapper rose"><XCircle size={22} /></div>
                </div>
                <div className="stat-card-modern__body">
                  <span className="stat-card-modern__value">{overallSummary.absent}</span>
                  <span className="stat-card-modern__label">Absent</span>
                </div>
              </div>
              <div className="stat-card-modern">
                <div className="stat-card-modern__header">
                  <div className="stat-card-modern__icon-wrapper amber"><Clock size={22} /></div>
                </div>
                <div className="stat-card-modern__body">
                  <span className="stat-card-modern__value">{overallSummary.late}</span>
                  <span className="stat-card-modern__label">Late</span>
                </div>
              </div>
            </div>

            {/* Subject-wise Summary */}
            {subjectSummaries.length > 0 && (
              <div className="mgmt-card">
                <div className="mgmt-controls" style={{ justifyContent: 'flex-start' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text)', margin: 0 }}>
                    Subject-Wise Attendance Summary
                  </h3>
                </div>
                <div className="table-responsive">
                  <table className="mgmt-table">
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Total Classes</th>
                        <th>Present</th>
                        <th>Absent</th>
                        <th>Late</th>
                        <th>Percentage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subjectSummaries.map((item) => (
                        <tr key={item.subject._id}>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <strong style={{ color: 'var(--color-text)' }}>{item.subject.subjectName}</strong>
                              <span style={{ fontFamily: 'monospace', color: 'var(--primary-700)', fontSize: '0.78rem', fontWeight: 600 }}>
                                {item.subject.subjectCode}
                              </span>
                            </div>
                          </td>
                          <td>{item.totalClasses}</td>
                          <td>{item.present}</td>
                          <td>{item.absent}</td>
                          <td>{item.late}</td>
                          <td>
                            <span className={`status-badge ${item.attendancePercentage >= 75 ? 'active' : 'inactive'}`}>
                              {item.attendancePercentage}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Detailed Records Table with Filters */}
            <div className="mgmt-card">
              <div className="mgmt-controls">
                <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className="control-select">
                  <option value="">All Enrolled Subjects</option>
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
                  {(startDate || endDate || subjectFilter) && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setStartDate('');
                        setEndDate('');
                        setSubjectFilter('');
                      }}
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>

              <div className="table-responsive">
                <table className="mgmt-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Subject</th>
                      <th>Session / Period</th>
                      <th>Instructor</th>
                      <th>Status</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr className="table-loading-row"><td colSpan="6">Loading attendance records...</td></tr>
                    ) : records.length === 0 ? (
                      <tr>
                        <td colSpan="6">
                          <div className="table-empty-state">
                            <CalendarCheck2 size={40} strokeWidth={1.5} />
                            <h4>No attendance records found</h4>
                            <p>
                              {subjectFilter || startDate || endDate
                                ? 'No attendance records match your selected filters.'
                                : 'Your attendance records will appear here once your teachers mark class attendance.'}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      records.map((r) => (
                        <tr key={r._id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem' }}>
                              <Calendar size={14} />
                              <span>{formatUtcDate(r.session?.attendanceDate)}</span>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <span style={{ fontWeight: 600 }}>{r.session?.subject?.subjectName}</span>
                              <span style={{ fontFamily: 'monospace', color: 'var(--primary-700)', fontSize: '0.78rem', fontWeight: 600 }}>
                                {r.session?.subject?.subjectCode}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <strong style={{ fontSize: '0.88rem' }}>{r.session?.sessionName}</strong>
                              {r.session?.topic && <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>{r.session.topic}</span>}
                            </div>
                          </td>
                          <td style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                            {r.session?.teacher?.fullName || 'Teacher'}
                          </td>
                          <td>{statusBadge(r.status)}</td>
                          <td style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                            {r.remarks || '—'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mgmt-pagination">
                <span>Total Records: {records.length}</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentAttendance;
