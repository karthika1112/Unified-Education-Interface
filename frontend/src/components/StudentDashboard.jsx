import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import StudentSidebar from './StudentSidebar.jsx';
import Header from './Header.jsx';
import { getStudentDashboard } from '../api/courseworkApi.js';
import {
  BookOpen,
  FileCheck2,
  CalendarCheck2,
  Award,
  Megaphone,
  Sparkles,
  ArrowRight,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
} from 'lucide-react';
import './DashboardLayout.css';
import './Dashboard.css';
import './StatCards.css';

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchDashboard = async () => {
      try {
        const res = await getStudentDashboard();
        if (isMounted) {
          setData(res);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || err.message || 'Unable to load student dashboard');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    fetchDashboard();
    return () => {
      isMounted = false;
    };
  }, []);

  const studentName = data?.student?.fullName || 'Student';
  const metrics = data?.metrics || {};
  const attendance = metrics.attendanceSummary || {
    totalClasses: 0,
    present: 0,
    absent: 0,
    late: 0,
    attendancePercentage: 0,
  };
  const marks = metrics.marksSummary || {
    totalAssessments: 0,
    totalMarksObtained: 0,
    totalMaxMarks: 0,
    overallPercentage: 0,
  };
  const upcomingDeadlines = data?.upcomingDeadlines || [];
  const recentMarks = data?.recentMarks || [];
  const recentAttendance = data?.recentAttendance || [];
  const announcements = data?.announcements || [];

  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—';

  const formatUtcDate = (d) =>
    d
      ? new Date(d).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          timeZone: 'UTC',
        })
      : '—';

  return (
    <div className="admin-dashboard-layout">
      <StudentSidebar />
      <div className="admin-main">
        <Header title="Student Portal" />
        <main className="admin-content-area">
          {/* Welcome Banner */}
          <div
            className="dashboard-welcome-banner"
            style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #4338ca 100%)' }}
          >
            <div className="dashboard-welcome-content">
              <div className="dashboard-welcome-tag">
                <Sparkles size={14} /> Academic Student Workspace
              </div>
              <h2 className="dashboard-welcome-title">Welcome back, {studentName}!</h2>
              <p className="dashboard-welcome-desc">
                Track your enrolled subjects, upcoming assignment deadlines, attendance, and academic performance.
              </p>
            </div>
            <div className="dashboard-welcome-badge">
              <BookOpen size={28} />
              <span>{loading ? '...' : `${metrics.enrolledSubjectsCount || 0} Subjects`}</span>
            </div>
          </div>

          {error && (
            <div className="error-banner" style={{ marginBottom: '1.5rem' }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Real-Time Metrics Cards */}
          <div className="stat-cards-grid">
            <div className="stat-card-modern">
              <div className="stat-card-modern__header">
                <div className="stat-card-modern__icon-wrapper purple">
                  <BookOpen size={22} />
                </div>
              </div>
              <div className="stat-card-modern__body">
                <span className="stat-card-modern__value">
                  {loading ? '...' : metrics.enrolledSubjectsCount ?? 0}
                </span>
                <span className="stat-card-modern__label">Enrolled Subjects</span>
              </div>
            </div>

            <div className="stat-card-modern">
              <div className="stat-card-modern__header">
                <div className="stat-card-modern__icon-wrapper blue">
                  <FileCheck2 size={22} />
                </div>
              </div>
              <div className="stat-card-modern__body">
                <span className="stat-card-modern__value">
                  {loading ? '...' : `${metrics.submittedAssignmentsCount ?? 0} / ${metrics.totalAssignments ?? 0}`}
                </span>
                <span className="stat-card-modern__label">
                  Assignments Submitted ({loading ? '...' : metrics.pendingAssignmentsCount ?? 0} Pending)
                </span>
              </div>
            </div>

            <div className="stat-card-modern">
              <div className="stat-card-modern__header">
                <div className="stat-card-modern__icon-wrapper emerald">
                  <CalendarCheck2 size={22} />
                </div>
              </div>
              <div className="stat-card-modern__body">
                <span className="stat-card-modern__value">
                  {loading ? '...' : `${attendance.attendancePercentage}%`}
                </span>
                <span className="stat-card-modern__label">
                  Overall Attendance ({attendance.present + attendance.late} / {attendance.totalClasses} classes)
                </span>
              </div>
            </div>

            <div className="stat-card-modern">
              <div className="stat-card-modern__header">
                <div className="stat-card-modern__icon-wrapper amber">
                  <Award size={22} />
                </div>
              </div>
              <div className="stat-card-modern__body">
                <span className="stat-card-modern__value">
                  {loading ? '...' : `${marks.overallPercentage}%`}
                </span>
                <span className="stat-card-modern__label">
                  Overall Performance ({marks.totalMarksObtained} / {marks.totalMaxMarks})
                </span>
              </div>
            </div>
          </div>

          {/* Upcoming Assignment Deadlines */}
          <div style={{ marginBottom: '2rem' }}>
            <div className="dashboard-section-header">
              <h3 className="dashboard-section-title">Upcoming Assignment Deadlines</h3>
              <Link to="/student/assignments" style={{ color: 'var(--primary-600)', fontWeight: 600, fontSize: '0.85rem', textDecoration: 'none' }}>
                View All Assignments →
              </Link>
            </div>

            <div className="mgmt-card" style={{ marginTop: '0.75rem' }}>
              {loading ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--primary-600)' }}>Loading deadlines...</div>
              ) : upcomingDeadlines.length === 0 ? (
                <div className="table-empty-state">
                  <FileCheck2 size={36} strokeWidth={1.5} />
                  <h4>No upcoming deadlines</h4>
                  <p>You have no upcoming assignment due dates right now.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="mgmt-table">
                    <thead>
                      <tr>
                        <th>Assignment</th>
                        <th>Subject</th>
                        <th>Due Date</th>
                        <th>Max Marks</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {upcomingDeadlines.map((item) => (
                        <tr key={item._id}>
                          <td><strong>{item.title}</strong></td>
                          <td>
                            {item.subject?.subjectName}{' '}
                            <span style={{ fontFamily: 'monospace', color: 'var(--primary-700)', fontSize: '0.78rem' }}>
                              ({item.subject?.subjectCode})
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem' }}>
                              <Calendar size={14} />
                              <span>{formatDate(item.dueDate)}</span>
                            </div>
                          </td>
                          <td style={{ fontWeight: 600 }}>{item.maxMarks}</td>
                          <td>
                            {item.isSubmitted ? (
                              <span className="status-badge active">
                                <CheckCircle2 size={12} /> {item.submissionStatus === 'graded' ? 'Graded' : 'Submitted'}
                              </span>
                            ) : (
                              <span className="status-badge" style={{ backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning-text)' }}>
                                <Clock size={12} /> Pending
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Recent Marks & Recent Attendance */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            {/* Recent Marks */}
            <div className="mgmt-card">
              <div className="mgmt-controls" style={{ justifyContent: 'space-between' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: 'var(--color-text)' }}>Recent Marks</h3>
                <Link to="/student/marks" style={{ color: 'var(--primary-600)', fontWeight: 600, fontSize: '0.82rem', textDecoration: 'none' }}>
                  Full Report →
                </Link>
              </div>
              {loading ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--primary-600)' }}>Loading marks...</div>
              ) : recentMarks.length === 0 ? (
                <div className="table-empty-state">
                  <Award size={32} strokeWidth={1.5} />
                  <h4>No marks published yet</h4>
                  <p>Assessment scores will appear here once graded.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="mgmt-table">
                    <thead>
                      <tr>
                        <th>Assessment</th>
                        <th>Marks</th>
                        <th>%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentMarks.map((m) => (
                        <tr key={m._id}>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <strong style={{ fontSize: '0.88rem' }}>{m.assessment?.title}</strong>
                              <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                                {m.assessment?.subject?.subjectName} · {m.assessment?.assessmentType}
                              </span>
                            </div>
                          </td>
                          <td style={{ fontWeight: 600 }}>
                            {m.marksObtained} / {m.assessment?.maxMarks}
                          </td>
                          <td style={{ fontWeight: 700, color: 'var(--primary-700)' }}>{m.percentage}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Recent Attendance */}
            <div className="mgmt-card">
              <div className="mgmt-controls" style={{ justifyContent: 'space-between' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: 'var(--color-text)' }}>Recent Attendance</h3>
                <Link to="/student/attendance" style={{ color: 'var(--primary-600)', fontWeight: 600, fontSize: '0.82rem', textDecoration: 'none' }}>
                  Full History →
                </Link>
              </div>
              {loading ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--primary-600)' }}>Loading attendance...</div>
              ) : recentAttendance.length === 0 ? (
                <div className="table-empty-state">
                  <CalendarCheck2 size={32} strokeWidth={1.5} />
                  <h4>No attendance records yet</h4>
                  <p>Your recent class attendance will appear here.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="mgmt-table">
                    <thead>
                      <tr>
                        <th>Date & Session</th>
                        <th>Subject</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentAttendance.map((r) => (
                        <tr key={r._id}>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <strong style={{ fontSize: '0.86rem' }}>{formatUtcDate(r.session?.attendanceDate)}</strong>
                              <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>{r.session?.sessionName}</span>
                            </div>
                          </td>
                          <td style={{ fontSize: '0.85rem' }}>{r.session?.subject?.subjectName}</td>
                          <td>
                            {r.status === 'present' ? (
                              <span className="status-badge active"><CheckCircle2 size={12} /> Present</span>
                            ) : r.status === 'late' ? (
                              <span className="status-badge" style={{ backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning-text)' }}>
                                <Clock size={12} /> Late
                              </span>
                            ) : (
                              <span className="status-badge inactive"><XCircle size={12} /> Absent</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Institutional Announcements */}
          <div style={{ marginBottom: '2rem' }}>
            <div className="dashboard-section-header">
              <h3 className="dashboard-section-title">Institutional Announcements</h3>
              <span className="dashboard-section-subtitle">Official notices and circulars for students</span>
            </div>

            <div className="mgmt-card" style={{ marginTop: '0.75rem' }}>
              {announcements.length === 0 ? (
                <div className="table-empty-state">
                  <Megaphone size={36} strokeWidth={1.5} />
                  <h4>No announcements published</h4>
                  <p>Check back later for circulars and notifications from administration.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {announcements.map((ann, idx) => (
                    <div
                      key={ann._id}
                      style={{
                        padding: '1.25rem 1.5rem',
                        borderBottom: idx === announcements.length - 1 ? 'none' : '1px solid var(--color-border-subtle)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.35rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ color: 'var(--color-text)', fontSize: '0.98rem' }}>{ann.title}</strong>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--color-text-subtle)', fontSize: '0.8rem' }}>
                          <Clock size={13} />
                          <span>{ann.publishedAt ? new Date(ann.publishedAt).toLocaleDateString() : 'Recent'}</span>
                        </div>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                        {ann.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Action Shortcuts */}
          <div>
            <div className="dashboard-section-header">
              <h3 className="dashboard-section-title">Student Shortcuts</h3>
              <span className="dashboard-section-subtitle">Quick access to your academic modules</span>
            </div>

            <div className="dashboard-shortcuts-grid">
              <Link to="/student/assignments" className="shortcut-card">
                <div className="shortcut-card__icon purple">
                  <FileCheck2 size={24} />
                </div>
                <div className="shortcut-card__info">
                  <h4>Assignments</h4>
                  <p>View coursework instructions, submit your work, and check teacher feedback.</p>
                </div>
                <div className="shortcut-card__arrow">
                  <ArrowRight size={18} />
                </div>
              </Link>

              <Link to="/student/attendance" className="shortcut-card">
                <div className="shortcut-card__icon emerald">
                  <CalendarCheck2 size={24} />
                </div>
                <div className="shortcut-card__info">
                  <h4>Attendance</h4>
                  <p>Review your daily attendance records and subject-wise percentages.</p>
                </div>
                <div className="shortcut-card__arrow">
                  <ArrowRight size={18} />
                </div>
              </Link>

              <Link to="/student/marks" className="shortcut-card">
                <div className="shortcut-card__icon blue">
                  <Award size={24} />
                </div>
                <div className="shortcut-card__info">
                  <h4>Marks & Performance</h4>
                  <p>Inspect exam scores, subject averages, and instructor remarks.</p>
                </div>
                <div className="shortcut-card__arrow">
                  <ArrowRight size={18} />
                </div>
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentDashboard;
