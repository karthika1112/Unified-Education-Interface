import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import StatCards from './StatCards.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getOverviewReport, getAttendanceReport } from '../api/reportsApi.js';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Users,
  Layers,
  BookOpen,
  Megaphone,
  UserCheck2,
  GraduationCap,
  BarChart3,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Clock,
  AlertCircle,
  CalendarCheck2,
} from 'lucide-react';
import EmptyState from './common/EmptyState.jsx';
import LoadingState from './common/LoadingState.jsx';
import './DashboardLayout.css';
import './Dashboard.css';

const QUICK_MODULES = [
  {
    to: '/admin/users',
    title: 'User Management',
    desc: 'Register, inspect, edit, and manage access for students and teachers.',
    icon: Users,
    color: 'purple',
  },
  {
    to: '/admin/departments',
    title: 'Department Management',
    desc: 'Configure faculty divisions, department codes, and academic units.',
    icon: Layers,
    color: 'blue',
  },
  {
    to: '/admin/subjects',
    title: 'Subject Management',
    desc: 'Maintain courses, subject codes, and department mappings.',
    icon: BookOpen,
    color: 'emerald',
  },
  {
    to: '/admin/assignments',
    title: 'Teacher Assignments',
    desc: 'Assign accredited faculty instructors to active subjects.',
    icon: UserCheck2,
    color: 'purple',
  },
  {
    to: '/admin/enrollments',
    title: 'Student Enrollments',
    desc: 'Enroll students into subjects and review active class rosters.',
    icon: GraduationCap,
    color: 'blue',
  },
  {
    to: '/admin/announcements',
    title: 'Announcements',
    desc: 'Broadcast institutional news and notices to your community.',
    icon: Megaphone,
    color: 'amber',
  },
];

const AdminDashboard = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [attendanceStats, setAttendanceStats] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadAnalytics = async () => {
      try {
        const [ov, att] = await Promise.all([
          getOverviewReport(),
          getAttendanceReport({}),
        ]);
        if (isMounted) {
          setOverview(ov);
          setAttendanceStats(att?.subjectStats || []);
          setAnalyticsError(null);
        }
      } catch (err) {
        if (isMounted) {
          setAnalyticsError(
            err.response?.data?.message || 'Unable to load overview analytics'
          );
        }
      } finally {
        if (isMounted) {
          setAnalyticsLoading(false);
        }
      }
    };
    loadAnalytics();
    return () => {
      isMounted = false;
    };
  }, []);

  const adminName = user?.fullName || 'Administrator';
  const recentActivity = overview?.recentActivity?.slice(0, 5) || [];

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
      <Sidebar />
      <div className="admin-main">
        <Header title="System Overview" />
        <main className="admin-content-area">
          {/* Welcome Banner */}
          <section className="dashboard-welcome-banner">
            <div className="dashboard-welcome-content">
              <div className="dashboard-welcome-tag">
                <Sparkles size={14} /> Academic Management System
              </div>
              <h2 className="dashboard-welcome-title">
                Welcome back, {adminName}
              </h2>
              <p className="dashboard-welcome-desc">
                Monitor real-time platform statistics, oversee faculty and student
                access, organize departments and subjects, and review institutional
                academic analytics.
              </p>
            </div>
            <div className="dashboard-welcome-visual">
              <img
                src="/assets/illustrations/role-admin.svg"
                alt="Administrator analytics and institutional oversight"
                className="dashboard-welcome-illustration"
              />
              <div className="dashboard-welcome-badge">
                <ShieldCheck size={28} />
                <span>Verified Administrator</span>
              </div>
            </div>
          </section>

          {/* Real-time Summary Statistics Cards */}
          <StatCards />

          {/* Analytics Chart + Recent Activity (Real Backend Data) */}
          <section className="admin-insights-grid">
            <div className="uei-card">
              <div className="uei-card__header">
                <div>
                  <h3 className="uei-card-title">Subject Attendance Overview</h3>
                  <p className="uei-caption" style={{ marginTop: '2px' }}>
                    Live attendance percentage by subject
                  </p>
                </div>
                <Link to="/admin/reports" className="uei-btn uei-btn--secondary uei-btn--sm">
                  <BarChart3 size={14} />
                  <span>Full Reports</span>
                </Link>
              </div>
              <div className="uei-card__body">
                {analyticsLoading ? (
                  <LoadingState message="Loading attendance chart…" minHeight="240px" />
                ) : analyticsError ? (
                  <div className="error-banner">
                    <AlertCircle size={16} />
                    <span>{analyticsError}</span>
                  </div>
                ) : attendanceStats.length === 0 ? (
                  <EmptyState
                    illustration="/assets/illustrations/empty-data.svg"
                    illustrationAlt="No attendance sessions recorded"
                    title="No attendance sessions yet"
                    description="Subject attendance charts will appear once teachers record attendance sessions."
                  />
                ) : (
                  <div style={{ width: '100%', height: 260 }}>
                    <ResponsiveContainer>
                      <BarChart data={attendanceStats.slice(0, 8)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E2F0" />
                        <XAxis dataKey="subjectCode" tick={{ fontSize: 12, fill: '#6B7280' }} />
                        <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12, fill: '#6B7280' }} />
                        <Tooltip />
                        <Bar
                          dataKey="attendancePercentage"
                          name="Attendance %"
                          fill="#7C3AED"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            <div className="uei-card">
              <div className="uei-card__header">
                <div>
                  <h3 className="uei-card-title">Recent Academic Activity</h3>
                  <p className="uei-caption" style={{ marginTop: '2px' }}>
                    Latest sessions, assignments &amp; assessments
                  </p>
                </div>
                <Link to="/admin/reports" className="uei-btn uei-btn--ghost uei-btn--sm">
                  <span>View all</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
              <div className="uei-card__body" style={{ padding: 0 }}>
                {analyticsLoading ? (
                  <LoadingState message="Loading recent activity…" minHeight="240px" />
                ) : analyticsError ? (
                  <div style={{ padding: '1.25rem' }}>
                    <div className="error-banner">
                      <AlertCircle size={16} />
                      <span>{analyticsError}</span>
                    </div>
                  </div>
                ) : recentActivity.length === 0 ? (
                  <EmptyState
                    illustration="/assets/illustrations/empty-data.svg"
                    illustrationAlt="No recent academic activity"
                    title="No recent activity"
                    description="Academic updates will appear here as coursework and attendance are logged."
                  />
                ) : (
                  <ul className="admin-activity-list">
                    {recentActivity.map((act) => (
                      <li key={`${act.type}-${act.id}`} className="admin-activity-item">
                        <div className="admin-activity-item__main">
                          <span className="uei-badge uei-badge--purple">{act.type}</span>
                          <strong className="admin-activity-item__title">{act.title}</strong>
                          <span className="admin-activity-item__meta">
                            {act.subjectName} ({act.subjectCode}) · {act.actorName}
                          </span>
                        </div>
                        <span className="admin-activity-item__date">
                          {formatDate(act.createdAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {/* Quick Management Shortcuts */}
          <div className="dashboard-section-header">
            <h3 className="dashboard-section-title">Quick Actions &amp; Modules</h3>
            <span className="dashboard-section-subtitle">
              Direct access to core institutional workflows
            </span>
          </div>

          <div className="dashboard-shortcuts-grid">
            {QUICK_MODULES.map(({ to, title, desc, icon: Icon, color }) => (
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

export default AdminDashboard;
