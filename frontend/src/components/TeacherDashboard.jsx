import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import TeacherSidebar from './TeacherSidebar.jsx';
import Header from './Header.jsx';
import axiosInstance from '../api/axiosInstance.js';
import { getTeacherCoursework } from '../api/courseworkApi.js';
import { getTeacherAttendanceSessions } from '../api/attendanceApi.js';
import { getTeacherAssessments } from '../api/marksApi.js';
import {
  BookOpen,
  FolderOpen,
  FileCheck2,
  CalendarCheck2,
  Award,
  UserCheck,
  Megaphone,
  Sparkles,
  ArrowRight,
  AlertCircle,
  Clock,
} from 'lucide-react';
import EmptyState from './common/EmptyState.jsx';
import LoadingState from './common/LoadingState.jsx';
import './DashboardLayout.css';
import './Dashboard.css';
import './StatCards.css';

const TEACHER_SHORTCUTS = [
  {
    to: '/teacher/subjects',
    title: 'My Subjects',
    desc: 'Inspect your assigned subjects, codes, and department details.',
    icon: BookOpen,
    color: 'purple',
  },
  {
    to: '/teacher/materials',
    title: 'Study Materials',
    desc: 'Upload, organize, and share lecture notes and course resources.',
    icon: FolderOpen,
    color: 'blue',
  },
  {
    to: '/teacher/assignments',
    title: 'Coursework & Assignments',
    desc: 'Create assignments, review student submissions, and grade work.',
    icon: FileCheck2,
    color: 'amber',
  },
  {
    to: '/teacher/attendance',
    title: 'Attendance Tracking',
    desc: 'Create lecture sessions and record student attendance.',
    icon: CalendarCheck2,
    color: 'emerald',
  },
  {
    to: '/teacher/marks',
    title: 'Marks & Performance',
    desc: 'Create assessments and enter or update student marks.',
    icon: Award,
    color: 'purple',
  },
  {
    to: '/teacher/profile',
    title: 'Teacher Profile',
    desc: 'Review and update your faculty account details and password.',
    icon: UserCheck,
    color: 'blue',
  },
];

const TeacherDashboard = () => {
  const [data, setData] = useState(null);
  const [extraCounts, setExtraCounts] = useState({
    materials: 0,
    assignments: 0,
    sessions: 0,
    assessments: 0,
  });
  const [recentAssignments, setRecentAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchDashboard = async () => {
      try {
        const [dashRes, matRes, cwRes, attRes, marksRes] = await Promise.allSettled([
          axiosInstance.get('/teacher/dashboard'),
          axiosInstance.get('/teacher/materials', { params: { limit: 1 } }),
          getTeacherCoursework({ limit: 5 }),
          getTeacherAttendanceSessions({ limit: 1 }),
          getTeacherAssessments({ limit: 1 }),
        ]);

        if (!isMounted) return;

        if (dashRes.status === 'fulfilled') {
          setData(dashRes.value.data);
          setError(null);
        } else {
          const err = dashRes.reason;
          setError(err.response?.data?.message || err.message || 'Unable to load teacher dashboard');
        }

        const matData = matRes.status === 'fulfilled' ? matRes.value.data : null;
        const cwData = cwRes.status === 'fulfilled' ? cwRes.value : null;
        const attData = attRes.status === 'fulfilled' ? attRes.value : null;
        const marksData = marksRes.status === 'fulfilled' ? marksRes.value : null;

        setExtraCounts({
          materials: matData?.total ?? matData?.materials?.length ?? 0,
          assignments: cwData?.total ?? cwData?.assignments?.length ?? 0,
          sessions: attData?.total ?? attData?.sessions?.length ?? 0,
          assessments: marksData?.total ?? marksData?.assessments?.length ?? 0,
        });

        setRecentAssignments((cwData?.assignments || []).slice(0, 5));
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchDashboard();
    return () => {
      isMounted = false;
    };
  }, []);

  const teacherName = data?.teacher?.fullName || 'Faculty Instructor';
  const assignedSubjectsCount = data?.metrics?.assignedSubjectsCount || 0;
  const assignedSubjects = data?.metrics?.assignedSubjects || [];
  const announcements = data?.announcements || [];

  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—';

  return (
    <div className="admin-dashboard-layout">
      <TeacherSidebar />
      <div className="admin-main">
        <Header title="Instructor Portal" />
        <main className="admin-content-area">
          {/* Welcome Banner */}
          <section className="dashboard-welcome-banner">
            <div className="dashboard-welcome-content">
              <div className="dashboard-welcome-tag">
                <Sparkles size={14} /> Academic Faculty Workspace
              </div>
              <h2 className="dashboard-welcome-title">Welcome back, {teacherName}!</h2>
              <p className="dashboard-welcome-desc">
                Manage your assigned subjects, upload study materials, track attendance,
                publish coursework, and evaluate student performance.
              </p>
            </div>
            <div className="dashboard-welcome-visual">
              <img
                src="/assets/illustrations/role-teacher.svg"
                alt="Teacher instruction and coursework workspace"
                className="dashboard-welcome-illustration"
              />
              <div className="dashboard-welcome-badge">
                <BookOpen size={28} />
                <span>{loading ? '…' : `${assignedSubjectsCount} Assigned Subject(s)`}</span>
              </div>
            </div>
          </section>

          {error && (
            <div className="error-banner" style={{ marginBottom: '1.5rem' }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Real-Time Summary Cards */}
          <div className="stat-cards-grid">
            <div className="stat-card-modern">
              <div className="stat-card-modern__header">
                <div className="stat-card-modern__icon-wrapper purple">
                  <BookOpen size={22} />
                </div>
              </div>
              <div className="stat-card-modern__body">
                <span className="stat-card-modern__value">{loading ? '…' : assignedSubjectsCount}</span>
                <span className="stat-card-modern__label">Assigned Subjects</span>
              </div>
            </div>

            <div className="stat-card-modern">
              <div className="stat-card-modern__header">
                <div className="stat-card-modern__icon-wrapper blue">
                  <FolderOpen size={22} />
                </div>
              </div>
              <div className="stat-card-modern__body">
                <span className="stat-card-modern__value">{loading ? '…' : extraCounts.materials}</span>
                <span className="stat-card-modern__label">Study Materials</span>
              </div>
            </div>

            <div className="stat-card-modern">
              <div className="stat-card-modern__header">
                <div className="stat-card-modern__icon-wrapper amber">
                  <FileCheck2 size={22} />
                </div>
              </div>
              <div className="stat-card-modern__body">
                <span className="stat-card-modern__value">{loading ? '…' : extraCounts.assignments}</span>
                <span className="stat-card-modern__label">Coursework Assignments</span>
              </div>
            </div>

            <div className="stat-card-modern">
              <div className="stat-card-modern__header">
                <div className="stat-card-modern__icon-wrapper emerald">
                  <CalendarCheck2 size={22} />
                </div>
              </div>
              <div className="stat-card-modern__body">
                <span className="stat-card-modern__value">{loading ? '…' : extraCounts.sessions}</span>
                <span className="stat-card-modern__label">Attendance Sessions</span>
              </div>
            </div>

            <div className="stat-card-modern">
              <div className="stat-card-modern__header">
                <div className="stat-card-modern__icon-wrapper purple">
                  <Award size={22} />
                </div>
              </div>
              <div className="stat-card-modern__body">
                <span className="stat-card-modern__value">{loading ? '…' : extraCounts.assessments}</span>
                <span className="stat-card-modern__label">Assessments Published</span>
              </div>
            </div>
          </div>

          {/* Assigned Subjects & Recent Coursework */}
          <section className="admin-insights-grid">
            <div className="uei-card">
              <div className="uei-card__header">
                <div>
                  <h3 className="uei-card-title">Recent Coursework</h3>
                  <p className="uei-caption" style={{ marginTop: '2px' }}>
                    Latest assignments created across your subjects
                  </p>
                </div>
                <Link to="/teacher/assignments" className="uei-btn uei-btn--secondary uei-btn--sm">
                  <span>Manage</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
              <div className="uei-card__body" style={{ padding: 0 }}>
                {loading ? (
                  <LoadingState message="Loading coursework…" minHeight="200px" />
                ) : recentAssignments.length === 0 ? (
                  <EmptyState
                    illustration="/assets/illustrations/empty-assignments.svg"
                    illustrationAlt="No coursework created yet"
                    title="No coursework created yet"
                    description="Create assignments for your assigned subjects to start collecting student submissions."
                  />
                ) : (
                  <ul className="admin-activity-list">
                    {recentAssignments.map((asg) => (
                      <li key={asg._id} className="admin-activity-item">
                        <div className="admin-activity-item__main">
                          <span className="uei-badge uei-badge--purple">
                            {asg.subject?.subjectCode || 'Subject'}
                          </span>
                          <strong className="admin-activity-item__title">{asg.title}</strong>
                          <span className="admin-activity-item__meta">
                            Max Marks: {asg.maxMarks ?? '—'} · Due {formatDate(asg.dueDate)}
                          </span>
                        </div>
                        <span className={`status-badge ${asg.isActive !== false ? 'active' : 'inactive'}`}>
                          {asg.isActive !== false ? 'Active' : 'Closed'}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="uei-card">
              <div className="uei-card__header">
                <div>
                  <h3 className="uei-card-title">Institutional Announcements</h3>
                  <p className="uei-caption" style={{ marginTop: '2px' }}>
                    Official updates targeted to faculty
                  </p>
                </div>
                <Megaphone size={18} style={{ color: 'var(--color-primary)' }} />
              </div>
              <div className="uei-card__body" style={{ padding: 0 }}>
                {loading ? (
                  <LoadingState message="Loading announcements…" minHeight="200px" />
                ) : announcements.length === 0 ? (
                  <EmptyState
                    illustration="/assets/illustrations/empty-data.svg"
                    illustrationAlt="No announcements published"
                    title="No announcements published"
                    description="Check back later for circulars and notifications from administration."
                  />
                ) : (
                  <ul className="admin-activity-list">
                    {announcements.map((ann) => (
                      <li key={ann._id} className="admin-activity-item">
                        <div className="admin-activity-item__main">
                          <strong className="admin-activity-item__title">{ann.title}</strong>
                          <span className="admin-activity-item__meta">{ann.content}</span>
                        </div>
                        <span className="admin-activity-item__date" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={12} />
                          {ann.publishedAt ? formatDate(ann.publishedAt) : 'Recent'}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {/* Assigned Subjects Summary Strip */}
          {assignedSubjects.length > 0 && (
            <div className="uei-card" style={{ marginBottom: '2rem' }}>
              <div className="uei-card__header">
                <div>
                  <h3 className="uei-card-title">Your Assigned Subjects</h3>
                  <p className="uei-caption" style={{ marginTop: '2px' }}>
                    Active courses currently assigned to your teaching schedule
                  </p>
                </div>
                <Link to="/teacher/subjects" className="uei-btn uei-btn--ghost uei-btn--sm">
                  <span>View all</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
              <div className="uei-card__body" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                {assignedSubjects.map((subj) => (
                  <span key={subj._id} className="uei-badge uei-badge--purple" style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}>
                    {subj.subjectName} ({subj.subjectCode})
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Quick Action Shortcuts */}
          <div className="dashboard-section-header">
            <h3 className="dashboard-section-title">Faculty Teaching Modules</h3>
            <span className="dashboard-section-subtitle">
              Quick access to all teaching, grading, and attendance workflows
            </span>
          </div>

          <div className="dashboard-shortcuts-grid">
            {TEACHER_SHORTCUTS.map(({ to, title, desc, icon: Icon, color }) => (
              <Link key={to} to={to} className="shortcut-card">
                <div className={`shortcut-card__icon ${color}`}>
                  <Icon size={24} />
                </div>
                <div className="shortcut-card__info">
                  <h4>{title}</h4>
                  <p>{desc}</p>
                </div>
                <div className="shortcut-card__arrow">
                  <ArrowRight size={18} />
                </div>
              </Link>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default TeacherDashboard;
