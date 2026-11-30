import React from 'react';
import { Link } from 'react-router-dom';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import StatCards from './StatCards.jsx';
import {
  Users,
  Layers,
  BookOpen,
  Megaphone,
  ArrowRight,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import './DashboardLayout.css';
import './Dashboard.css';

const AdminDashboard = () => {
  return (
    <div className="admin-dashboard-layout">
      <Sidebar />
      <div className="admin-main">
        <Header title="System Overview" />
        <main className="admin-content-area">
          {/* Welcome Banner */}
          <div className="dashboard-welcome-banner">
            <div className="dashboard-welcome-content">
              <div className="dashboard-welcome-tag">
                <Sparkles size={14} /> Academic Management System
              </div>
              <h2 className="dashboard-welcome-title">Unified Education Interface</h2>
              <p className="dashboard-welcome-desc">
                Welcome to the central administrative hub. Monitor real-time platform statistics, manage
                faculty and student access, configure departments, and post institutional announcements.
              </p>
            </div>
            <div className="dashboard-welcome-badge">
              <ShieldCheck size={28} />
              <span>Verified Administrator</span>
            </div>
          </div>

          {/* Real-time Statistics Cards */}
          <StatCards />

          {/* Quick Management Shortcuts */}
          <div className="dashboard-section-header">
            <h3 className="dashboard-section-title">Academic Management Modules</h3>
            <span className="dashboard-section-subtitle">Quick access to essential management workflows</span>
          </div>

          <div className="dashboard-shortcuts-grid">
            <Link to="/admin/users" className="shortcut-card">
              <div className="shortcut-card__icon purple">
                <Users size={24} />
              </div>
              <div className="shortcut-card__info">
                <h4>User Management</h4>
                <p>Register, inspect, and toggle access for students and instructors.</p>
              </div>
              <div className="shortcut-card__arrow">
                <ArrowRight size={18} />
              </div>
            </Link>

            <Link to="/admin/departments" className="shortcut-card">
              <div className="shortcut-card__icon blue">
                <Layers size={24} />
              </div>
              <div className="shortcut-card__info">
                <h4>Department Management</h4>
                <p>Configure faculty divisions, department codes, and academic units.</p>
              </div>
              <div className="shortcut-card__arrow">
                <ArrowRight size={18} />
              </div>
            </Link>

            <Link to="/admin/subjects" className="shortcut-card">
              <div className="shortcut-card__icon emerald">
                <BookOpen size={24} />
              </div>
              <div className="shortcut-card__info">
                <h4>Subject Management</h4>
                <p>Maintain courses, course codes, syllabus links, and department mappings.</p>
              </div>
              <div className="shortcut-card__arrow">
                <ArrowRight size={18} />
              </div>
            </Link>

            <Link to="/admin/announcements" className="shortcut-card">
              <div className="shortcut-card__icon amber">
                <Megaphone size={24} />
              </div>
              <div className="shortcut-card__info">
                <h4>Announcements</h4>
                <p>Broadcast institutional news, schedules, and notifications across campus.</p>
              </div>
              <div className="shortcut-card__arrow">
                <ArrowRight size={18} />
              </div>
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
