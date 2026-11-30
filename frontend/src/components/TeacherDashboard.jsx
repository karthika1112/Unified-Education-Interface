import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import TeacherSidebar from './TeacherSidebar.jsx';
import Header from './Header.jsx';
import axiosInstance from '../api/axiosInstance.js';
import {
  BookOpen,
  Users,
  FileCheck2,
  CalendarCheck2,
  Megaphone,
  Sparkles,
  ArrowRight,
  AlertCircle,
  Clock,
  Info
} from 'lucide-react';
import './DashboardLayout.css';
import './Dashboard.css';
import './StatCards.css';

const TeacherDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchDashboard = async () => {
      try {
        const res = await axiosInstance.get('/teacher/dashboard');
        if (isMounted) {
          setData(res.data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || err.message || 'Unable to load teacher dashboard');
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

  const teacherName = data?.teacher?.fullName || 'Faculty Instructor';
  const assignedSubjects = data?.metrics?.assignedSubjectsCount || 0;
  const announcements = data?.announcements || [];

  return (
    <div className="admin-dashboard-layout">
      <TeacherSidebar />
      <div className="admin-main">
        <Header title="Instructor Portal" />
        <main className="admin-content-area">
          {/* Welcome Header */}
          <div className="dashboard-welcome-banner" style={{ background: 'linear-gradient(135deg, #4338ca 0%, #1e1b4b 100%)' }}>
            <div className="dashboard-welcome-content">
              <div className="dashboard-welcome-tag">
                <Sparkles size={14} /> Academic Faculty Workspace
              </div>
              <h2 className="dashboard-welcome-title">Welcome back, {teacherName}!</h2>
              <p className="dashboard-welcome-desc">
                Review your accredited subjects, syllabus objectives, and departmental notifications.
              </p>
            </div>
            <div className="dashboard-welcome-badge">
              <BookOpen size={28} />
              <span>Faculty Member</span>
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
            {/* Total Assigned Subjects (REAL DATA) */}
            <div className="stat-card-modern">
              <div className="stat-card-modern__header">
                <div className="stat-card-modern__icon-wrapper purple">
                  <BookOpen size={22} />
                </div>
              </div>
              <div className="stat-card-modern__body">
                <span className="stat-card-modern__value">{loading ? '...' : assignedSubjects}</span>
                <span className="stat-card-modern__label">Assigned Subjects</span>
              </div>
            </div>

            {/* Students Under Teacher (Not Configured until student-subject enrollment exists) */}
            <div className="stat-card-modern">
              <div className="stat-card-modern__header">
                <div className="stat-card-modern__icon-wrapper blue">
                  <Users size={22} />
                </div>
              </div>
              <div className="stat-card-modern__body">
                <span className="stat-card-modern__value" style={{ fontSize: '1.25rem', color: 'var(--color-text-muted)' }}>
                  Not Configured
                </span>
                <span className="stat-card-modern__label">Students Under Teacher</span>
              </div>
            </div>

            {/* Pending Assignments */}
            <div className="stat-card-modern">
              <div className="stat-card-modern__header">
                <div className="stat-card-modern__icon-wrapper amber">
                  <FileCheck2 size={22} />
                </div>
              </div>
              <div className="stat-card-modern__body">
                <span className="stat-card-modern__value" style={{ fontSize: '1.25rem', color: 'var(--color-text-muted)' }}>
                  Not Configured
                </span>
                <span className="stat-card-modern__label">Pending Assignments</span>
              </div>
            </div>

            {/* Attendance Overview */}
            <div className="stat-card-modern">
              <div className="stat-card-modern__header">
                <div className="stat-card-modern__icon-wrapper emerald">
                  <CalendarCheck2 size={22} />
                </div>
              </div>
              <div className="stat-card-modern__body">
                <span className="stat-card-modern__value" style={{ fontSize: '1.25rem', color: 'var(--color-text-muted)' }}>
                  Not Configured
                </span>
                <span className="stat-card-modern__label">Attendance Overview</span>
              </div>
            </div>
          </div>

          {/* Academic Schema Status Banner */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.25rem 1.5rem',
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '1rem',
            boxShadow: 'var(--shadow-xs)'
          }}>
            <div style={{ color: 'var(--primary-600)', marginTop: '2px' }}>
              <Info size={20} />
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
              <strong style={{ color: 'var(--color-text)', display: 'block', marginBottom: '0.2rem' }}>
                Subject Assignment Status
              </strong>
              {assignedSubjects > 0 ? (
                <>You currently have <strong>{assignedSubjects} subject(s)</strong> assigned to your teaching schedule. Visit <Link to="/teacher/subjects" style={{ color: 'var(--primary-600)', fontWeight: 600 }}>My Subjects</Link> to inspect them.</>
              ) : (
                <>No subjects have been assigned to your profile yet. Once an administrator assigns courses to you, they will appear in your curriculum overview.</>
              )}
            </div>
          </div>

          {/* Recent Campus Announcements */}
          <div style={{ marginBottom: '2rem' }}>
            <div className="dashboard-section-header">
              <h3 className="dashboard-section-title">Institutional Announcements</h3>
              <span className="dashboard-section-subtitle">Official notifications targeted to faculty members</span>
            </div>

            <div className="mgmt-card" style={{ marginTop: '1rem' }}>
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
                        gap: '0.35rem'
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

          {/* Quick Action Navigation Cards */}
          <div>
            <div className="dashboard-section-header">
              <h3 className="dashboard-section-title">Faculty Shortcuts</h3>
              <span className="dashboard-section-subtitle">Quick access to essential teaching modules</span>
            </div>

            <div className="dashboard-shortcuts-grid">
              <Link to="/teacher/subjects" className="shortcut-card">
                <div className="shortcut-card__icon purple">
                  <BookOpen size={24} />
                </div>
                <div className="shortcut-card__info">
                  <h4>My Subjects</h4>
                  <p>Inspect your assigned course syllabus, codes, and department details.</p>
                </div>
                <div className="shortcut-card__arrow">
                  <ArrowRight size={18} />
                </div>
              </Link>

              <div className="shortcut-card" style={{ cursor: 'default', opacity: 0.8 }}>
                <div className="shortcut-card__icon blue">
                  <FileCheck2 size={24} />
                </div>
                <div className="shortcut-card__info">
                  <h4>Assignment Manager</h4>
                  <p>Publish student homework and evaluate submissions (Upcoming).</p>
                </div>
              </div>

              <div className="shortcut-card" style={{ cursor: 'default', opacity: 0.8 }}>
                <div className="shortcut-card__icon emerald">
                  <CalendarCheck2 size={24} />
                </div>
                <div className="shortcut-card__info">
                  <h4>Attendance Tracking</h4>
                  <p>Mark lecture attendance and track student attendance (Upcoming).</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TeacherDashboard;
