import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import { getSubjects } from '../api/adminApi.js';
import {
  getOverviewReport,
  getAttendanceReport,
  getPerformanceReport,
  getAssignmentsReport,
  getTeachersReport,
} from '../api/reportsApi.js';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  BarChart3,
  Users,
  GraduationCap,
  BookOpen,
  CalendarCheck2,
  Award,
  FileCheck2,
  Download,
  AlertCircle,
  AlertTriangle,
  Clock,
  RefreshCw,
} from 'lucide-react';
import './UserManagement.css';
import './StatCards.css';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'performance', label: 'Performance' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'teachers', label: 'Teacher Workload' },
];

const AdminReports = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [subjects, setSubjects] = useState([]);
  const [subjectFilter, setSubjectFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [lowThreshold, setLowThreshold] = useState('75');

  const [overview, setOverview] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [performance, setPerformance] = useState(null);
  const [assignments, setAssignments] = useState(null);
  const [teachers, setTeachers] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSubjects = useCallback(async () => {
    try {
      const data = await getSubjects({ limit: 200 });
      setSubjects(data.subjects || data || []);
    } catch {
      // non-fatal
    }
  }, []);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (subjectFilter) params.subjectId = subjectFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const attParams = { ...params };
      if (lowThreshold) attParams.lowThreshold = lowThreshold;

      const [ov, att, perf, asg, tch] = await Promise.all([
        getOverviewReport(),
        getAttendanceReport(attParams),
        getPerformanceReport(params),
        getAssignmentsReport(params),
        getTeachersReport(subjectFilter ? { subjectId: subjectFilter } : {}),
      ]);

      setOverview(ov);
      setAttendance(att);
      setPerformance(perf);
      setAssignments(asg);
      setTeachers(tch);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load analytics reports');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, startDate, endDate, lowThreshold]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const formatPct = (val) => (val === null || val === undefined ? 'N/A' : `${val}%`);
  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          timeZone: 'UTC',
        })
      : '—';

  // CSV Export Helper
  const downloadCsv = (filename, headers, rows) => {
    const escapeCell = (val) => {
      const str = val === null || val === undefined ? '' : String(val);
      return `"${str.replace(/"/g, '""')}"`;
    };
    const csvLines = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))];
    const blob = new Blob([csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const dateTag = new Date().toISOString().slice(0, 10);

    if (activeTab === 'attendance' && attendance) {
      downloadCsv(
        `uei_attendance_report_${dateTag}.csv`,
        ['Subject Name', 'Subject Code', 'Sessions', 'Total Records', 'Present', 'Absent', 'Late', 'Attendance %'],
        (attendance.subjectStats || []).map((s) => [
          s.subjectName,
          s.subjectCode,
          s.totalSessions,
          s.totalRecords,
          s.present,
          s.absent,
          s.late,
          formatPct(s.attendancePercentage),
        ])
      );
      return;
    }

    if (activeTab === 'performance' && performance) {
      downloadCsv(
        `uei_performance_report_${dateTag}.csv`,
        ['Assessment', 'Type', 'Subject', 'Code', 'Instructor', 'Max Marks', 'Entries', 'Average Marks', 'Average %', 'Pass Count (>=40%)', 'Pass Rate %'],
        (performance.assessmentStats || []).map((a) => [
          a.title,
          a.assessmentType,
          a.subjectName,
          a.subjectCode,
          a.teacherName,
          a.maxMarks,
          a.markEntries,
          a.averageMarks ?? 'N/A',
          formatPct(a.averagePercentage),
          a.passCount ?? 'N/A',
          formatPct(a.passRate),
        ])
      );
      return;
    }

    if (activeTab === 'assignments' && assignments) {
      downloadCsv(
        `uei_assignments_report_${dateTag}.csv`,
        ['Assignment Title', 'Subject', 'Code', 'Instructor', 'Due Date', 'Enrolled', 'Submitted', 'Pending', 'Graded', 'Late'],
        (assignments.assignments || []).map((a) => [
          a.title,
          a.subjectName,
          a.subjectCode,
          a.teacherName,
          formatDate(a.dueDate),
          a.enrolledCount,
          a.submittedCount,
          a.pendingCount,
          a.gradedCount,
          a.lateCount,
        ])
      );
      return;
    }

    if (activeTab === 'teachers' && teachers) {
      downloadCsv(
        `uei_teachers_workload_${dateTag}.csv`,
        ['Teacher Name', 'Email', 'Status', 'Assigned Subjects Count', 'Assigned Subjects', 'Materials', 'Assignments', 'Attendance Sessions', 'Assessments'],
        (teachers.teachers || []).map((t) => [
          t.fullName,
          t.email,
          t.isActive ? 'Active' : 'Inactive',
          t.assignedSubjectsCount,
          (t.assignedSubjects || []).join('; '),
          t.materialsCount,
          t.assignmentsCount,
          t.attendanceSessionsCount,
          t.assessmentsCount,
        ])
      );
      return;
    }

    // Overview export
    if (overview) {
      downloadCsv(
        `uei_institution_overview_${dateTag}.csv`,
        ['Metric', 'Value'],
        [
          ['Total Students', overview.counts.totalStudents],
          ['Active Students', overview.counts.activeStudents],
          ['Total Teachers', overview.counts.totalTeachers],
          ['Active Teachers', overview.counts.activeTeachers],
          ['Total Subjects', overview.counts.totalSubjects],
          ['Active Subjects', overview.counts.activeSubjects],
          ['Total Enrollments', overview.counts.totalEnrollments],
          ['Overall Attendance %', formatPct(overview.attendance.overallPercentage)],
          ['Overall Performance %', formatPct(overview.performance.overallPercentage)],
          ['Active Assignments', overview.assignments.totalAssignments],
          ['Total Submissions', overview.assignments.totalSubmissions],
        ]
      );
    }
  };

  return (
    <div className="admin-dashboard-layout">
      <Sidebar />
      <div className="admin-main">
        <Header title="Reports & Analytics" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Institution Reports & Analytics</h2>
                <p>Real-time attendance, academic performance, coursework, and faculty workload insights</p>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn-secondary" onClick={fetchReports} disabled={loading}>
                  <RefreshCw size={15} /> Refresh
                </button>
                <button type="button" className="btn-primary" onClick={handleExportCsv} disabled={loading}>
                  <Download size={15} /> Export CSV
                </button>
              </div>
            </div>

            {error && (
              <div className="error-banner">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {/* Tabs & Global Filters */}
            <div className="mgmt-card">
              <div className="mgmt-controls" style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={activeTab === t.id ? 'btn-primary' : 'btn-secondary'}
                      style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}
                      onClick={() => setActiveTab(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {activeTab !== 'overview' && (
                <div className="mgmt-controls">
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

                  {activeTab !== 'teachers' && (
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
                    </div>
                  )}

                  {activeTab === 'attendance' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>Low Attendance &lt;</span>
                      <select
                        value={lowThreshold}
                        onChange={(e) => setLowThreshold(e.target.value)}
                        className="control-select"
                      >
                        <option value="65">65%</option>
                        <option value="75">75%</option>
                        <option value="85">85%</option>
                      </select>
                    </div>
                  )}

                  {(subjectFilter || startDate || endDate) && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setSubjectFilter('');
                        setStartDate('');
                        setEndDate('');
                      }}
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              )}
            </div>

            {loading ? (
              <div className="mgmt-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--primary-600)' }}>
                Aggregating live institutional analytics...
              </div>
            ) : (
              <>
                {/* ── OVERVIEW TAB ─────────────────────────────── */}
                {activeTab === 'overview' && overview && (
                  <>
                    <div className="stat-cards-grid" style={{ marginBottom: 0 }}>
                      <div className="stat-card-modern">
                        <div className="stat-card-modern__header">
                          <div className="stat-card-modern__icon-wrapper purple"><GraduationCap size={22} /></div>
                        </div>
                        <div className="stat-card-modern__body">
                          <span className="stat-card-modern__value">{overview.counts.totalStudents}</span>
                          <span className="stat-card-modern__label">
                            Students ({overview.counts.activeStudents} Active)
                          </span>
                        </div>
                      </div>
                      <div className="stat-card-modern">
                        <div className="stat-card-modern__header">
                          <div className="stat-card-modern__icon-wrapper blue"><Users size={22} /></div>
                        </div>
                        <div className="stat-card-modern__body">
                          <span className="stat-card-modern__value">{overview.counts.totalTeachers}</span>
                          <span className="stat-card-modern__label">
                            Teachers ({overview.counts.activeTeachers} Active)
                          </span>
                        </div>
                      </div>
                      <div className="stat-card-modern">
                        <div className="stat-card-modern__header">
                          <div className="stat-card-modern__icon-wrapper emerald"><BookOpen size={22} /></div>
                        </div>
                        <div className="stat-card-modern__body">
                          <span className="stat-card-modern__value">{overview.counts.totalSubjects}</span>
                          <span className="stat-card-modern__label">
                            Subjects · {overview.counts.totalEnrollments} Enrollments
                          </span>
                        </div>
                      </div>
                      <div className="stat-card-modern">
                        <div className="stat-card-modern__header">
                          <div className="stat-card-modern__icon-wrapper amber"><CalendarCheck2 size={22} /></div>
                        </div>
                        <div className="stat-card-modern__body">
                          <span className="stat-card-modern__value">{formatPct(overview.attendance.overallPercentage)}</span>
                          <span className="stat-card-modern__label">
                            Overall Attendance ({overview.attendance.totalRecords} Records)
                          </span>
                        </div>
                      </div>
                      <div className="stat-card-modern">
                        <div className="stat-card-modern__header">
                          <div className="stat-card-modern__icon-wrapper purple"><Award size={22} /></div>
                        </div>
                        <div className="stat-card-modern__body">
                          <span className="stat-card-modern__value">{formatPct(overview.performance.overallPercentage)}</span>
                          <span className="stat-card-modern__label">
                            Overall Performance ({overview.performance.totalEntries} Graded)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Recent Academic Activity */}
                    <div className="mgmt-card">
                      <div className="mgmt-controls" style={{ justifyContent: 'space-between' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Recent Academic Activity</h3>
                        <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                          Active Assignments: {overview.assignments.totalAssignments} · Submissions: {overview.assignments.totalSubmissions}
                        </span>
                      </div>
                      {overview.recentActivity.length === 0 ? (
                        <div className="table-empty-state">
                          <BarChart3 size={36} strokeWidth={1.5} />
                          <h4>No academic activity recorded yet</h4>
                          <p>Activity will appear as teachers create sessions, assignments, and assessments.</p>
                        </div>
                      ) : (
                        <div className="table-responsive">
                          <table className="mgmt-table">
                            <thead>
                              <tr>
                                <th>Activity Type</th>
                                <th>Title</th>
                                <th>Subject</th>
                                <th>Instructor</th>
                                <th>Date</th>
                              </tr>
                            </thead>
                            <tbody>
                              {overview.recentActivity.map((act) => (
                                <tr key={`${act.type}-${act.id}`}>
                                  <td><span className="role-badge student">{act.type}</span></td>
                                  <td><strong>{act.title}</strong></td>
                                  <td>{act.subjectName} ({act.subjectCode})</td>
                                  <td>{act.actorName}</td>
                                  <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                                      <Clock size={13} />
                                      <span>{formatDate(act.createdAt)}</span>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* ── ATTENDANCE TAB ───────────────────────────── */}
                {activeTab === 'attendance' && attendance && (
                  <>
                    <div className="mgmt-card" style={{ padding: '1.5rem' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>
                        Subject-Wise Attendance Percentage
                      </h3>
                      {attendance.subjectStats.length === 0 ? (
                        <div className="table-empty-state">
                          <CalendarCheck2 size={36} strokeWidth={1.5} />
                          <h4>No attendance data available</h4>
                          <p>No attendance sessions match the selected filters.</p>
                        </div>
                      ) : (
                        <div style={{ width: '100%', height: 280 }}>
                          <ResponsiveContainer>
                            <BarChart data={attendance.subjectStats}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                              <XAxis dataKey="subjectCode" tick={{ fontSize: 12 }} />
                              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="attendancePercentage" name="Attendance %" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>

                    <div className="mgmt-card">
                      <div className="mgmt-controls" style={{ justifyContent: 'space-between' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Subject Attendance Breakdown</h3>
                        <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                          Overall: {formatPct(attendance.overall.attendancePercentage)} ({attendance.overall.totalSessions} Sessions)
                        </span>
                      </div>
                      <div className="table-responsive">
                        <table className="mgmt-table">
                          <thead>
                            <tr>
                              <th>Subject</th>
                              <th>Sessions</th>
                              <th>Records</th>
                              <th>Present</th>
                              <th>Absent</th>
                              <th>Late</th>
                              <th>Attendance %</th>
                            </tr>
                          </thead>
                          <tbody>
                            {attendance.subjectStats.length === 0 ? (
                              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>No records found.</td></tr>
                            ) : (
                              attendance.subjectStats.map((s) => (
                                <tr key={s.subjectId}>
                                  <td><strong>{s.subjectName}</strong> ({s.subjectCode})</td>
                                  <td>{s.totalSessions}</td>
                                  <td>{s.totalRecords}</td>
                                  <td>{s.present}</td>
                                  <td>{s.absent}</td>
                                  <td>{s.late}</td>
                                  <td><strong>{formatPct(s.attendancePercentage)}</strong></td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="mgmt-card">
                      <div className="mgmt-controls" style={{ justifyContent: 'space-between' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <AlertTriangle size={16} color="#dc2626" /> Students with Low Attendance (&lt; {attendance.lowThreshold}%)
                        </h3>
                      </div>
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
                            {attendance.lowAttendanceStudents.length === 0 ? (
                              <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                                  No students below {attendance.lowThreshold}% attendance threshold.
                                </td>
                              </tr>
                            ) : (
                              attendance.lowAttendanceStudents.map((st) => (
                                <tr key={st.studentId}>
                                  <td>
                                    <div className="user-cell">
                                      <div className="user-cell__avatar">{st.fullName?.charAt(0)?.toUpperCase() || 'S'}</div>
                                      <div className="user-cell__details">
                                        <span className="user-cell__name">{st.fullName}</span>
                                        <span className="user-cell__email">{st.email}</span>
                                      </div>
                                    </div>
                                  </td>
                                  <td>{st.totalClasses}</td>
                                  <td>{st.present}</td>
                                  <td>{st.absent}</td>
                                  <td>{st.late}</td>
                                  <td><span className="status-badge inactive">{formatPct(st.attendancePercentage)}</span></td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                )}

                {/* ── PERFORMANCE TAB ──────────────────────────── */}
                {activeTab === 'performance' && performance && (
                  <>
                    <div className="mgmt-card" style={{ padding: '1.5rem' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>
                        Subject-Wise Academic Performance (Average %)
                      </h3>
                      {performance.subjectPerformance.length === 0 ? (
                        <div className="table-empty-state">
                          <Award size={36} strokeWidth={1.5} />
                          <h4>No assessment performance data</h4>
                          <p>No active assessments or marks match the selected filters.</p>
                        </div>
                      ) : (
                        <div style={{ width: '100%', height: 280 }}>
                          <ResponsiveContainer>
                            <BarChart data={performance.subjectPerformance}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                              <XAxis dataKey="subjectCode" tick={{ fontSize: 12 }} />
                              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="averagePercentage" name="Average %" fill="#4338ca" radius={[6, 6, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>

                    <div className="mgmt-card">
                      <div className="mgmt-controls" style={{ justifyContent: 'space-between' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Assessment-Wise Marks & Pass Statistics</h3>
                        <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                          Overall: {formatPct(performance.overall.overallPercentage)} · Pass defined as &ge; 40%
                        </span>
                      </div>
                      <div className="table-responsive">
                        <table className="mgmt-table">
                          <thead>
                            <tr>
                              <th>Assessment</th>
                              <th>Subject</th>
                              <th>Type</th>
                              <th>Instructor</th>
                              <th>Entries</th>
                              <th>Avg Marks</th>
                              <th>Avg %</th>
                              <th>Pass Rate</th>
                            </tr>
                          </thead>
                          <tbody>
                            {performance.assessmentStats.length === 0 ? (
                              <tr><td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>No assessments found.</td></tr>
                            ) : (
                              performance.assessmentStats.map((a) => (
                                <tr key={a.assessmentId}>
                                  <td><strong>{a.title}</strong></td>
                                  <td>{a.subjectName} ({a.subjectCode})</td>
                                  <td><span className="role-badge student">{a.assessmentType}</span></td>
                                  <td>{a.teacherName}</td>
                                  <td>{a.markEntries}</td>
                                  <td>{a.averageMarks !== null ? `${a.averageMarks} / ${a.maxMarks}` : 'N/A'}</td>
                                  <td><strong>{formatPct(a.averagePercentage)}</strong></td>
                                  <td>{a.passRate !== null ? `${a.passRate}% (${a.passCount}/${a.markEntries})` : 'N/A'}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                )}

                {/* ── ASSIGNMENTS TAB ──────────────────────────── */}
                {activeTab === 'assignments' && assignments && (
                  <div className="mgmt-card">
                    <div className="mgmt-controls" style={{ justifyContent: 'space-between' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Assignment Submission & Pending Counts</h3>
                      <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        Submitted: {assignments.overall.totalSubmitted} · Pending: {assignments.overall.totalPending} · Graded: {assignments.overall.totalGraded}
                      </span>
                    </div>
                    <div className="table-responsive">
                      <table className="mgmt-table">
                        <thead>
                          <tr>
                            <th>Assignment</th>
                            <th>Subject</th>
                            <th>Instructor</th>
                            <th>Due Date</th>
                            <th>Enrolled</th>
                            <th>Submitted</th>
                            <th>Pending</th>
                            <th>Graded</th>
                            <th>Late</th>
                          </tr>
                        </thead>
                        <tbody>
                          {assignments.assignments.length === 0 ? (
                            <tr>
                              <td colSpan="9">
                                <div className="table-empty-state">
                                  <FileCheck2 size={36} strokeWidth={1.5} />
                                  <h4>No assignments found</h4>
                                  <p>No active assignments match the selected filters.</p>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            assignments.assignments.map((a) => (
                              <tr key={a.assignmentId}>
                                <td><strong>{a.title}</strong></td>
                                <td>{a.subjectName} ({a.subjectCode})</td>
                                <td>{a.teacherName}</td>
                                <td>{formatDate(a.dueDate)}</td>
                                <td>{a.enrolledCount}</td>
                                <td><span className="status-badge active">{a.submittedCount}</span></td>
                                <td><span className="status-badge" style={{ backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning-text)' }}>{a.pendingCount}</span></td>
                                <td>{a.gradedCount}</td>
                                <td>{a.lateCount}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* ── TEACHER WORKLOAD TAB ─────────────────────── */}
                {activeTab === 'teachers' && teachers && (
                  <div className="mgmt-card">
                    <div className="mgmt-controls" style={{ justifyContent: 'space-between' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Teacher Workload & Coursework Statistics</h3>
                      <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        Total Teachers: {teachers.totalTeachers}
                      </span>
                    </div>
                    <div className="table-responsive">
                      <table className="mgmt-table">
                        <thead>
                          <tr>
                            <th>Instructor</th>
                            <th>Assigned Subjects</th>
                            <th>Materials</th>
                            <th>Assignments</th>
                            <th>Attendance Sessions</th>
                            <th>Assessments</th>
                          </tr>
                        </thead>
                        <tbody>
                          {teachers.teachers.length === 0 ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>No teachers found.</td></tr>
                          ) : (
                            teachers.teachers.map((t) => (
                              <tr key={t.teacherId}>
                                <td>
                                  <div className="user-cell">
                                    <div className="user-cell__avatar">{t.fullName?.charAt(0)?.toUpperCase() || 'T'}</div>
                                    <div className="user-cell__details">
                                      <span className="user-cell__name">{t.fullName}</span>
                                      <span className="user-cell__email">{t.email}</span>
                                    </div>
                                  </div>
                                </td>
                                <td style={{ maxWidth: '280px', fontSize: '0.82rem' }}>
                                  <strong>{t.assignedSubjectsCount}</strong>
                                  {t.assignedSubjects.length > 0 && (
                                    <div style={{ color: 'var(--color-text-muted)', marginTop: '2px' }}>
                                      {t.assignedSubjects.join(', ')}
                                    </div>
                                  )}
                                </td>
                                <td>{t.materialsCount}</td>
                                <td>{t.assignmentsCount}</td>
                                <td>{t.attendanceSessionsCount}</td>
                                <td>{t.assessmentsCount}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminReports;
