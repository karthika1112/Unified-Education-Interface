import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  FolderOpen,
  FileCheck2,
  CalendarCheck2,
  Award,
  UserCheck,
  LogOut,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import './Sidebar.css';

const linkClass = ({ isActive }) => (isActive ? 'admin-sidebar__link active' : 'admin-sidebar__link');

const TeacherSidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch {
      window.location.href = '/login';
    }
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__header">
        <div className="admin-sidebar__logo-badge" style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #4338ca 100%)' }}>
          <span>UEI</span>
        </div>
        <div className="admin-sidebar__brand-info">
          <span className="admin-sidebar__brand-title">Unified Education</span>
          <span className="admin-sidebar__brand-subtitle" style={{ color: '#4338ca' }}>Teacher Portal</span>
        </div>
      </div>

      <div className="admin-sidebar__section-title">Instructor Space</div>

      <nav className="admin-sidebar__nav">
        <NavLink to="/teacher/dashboard" className={linkClass} end>
          <LayoutDashboard size={18} className="icon" />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/teacher/subjects" className={linkClass}>
          <BookOpen size={18} className="icon" />
          <span>My Subjects</span>
        </NavLink>
        <NavLink to="/teacher/materials" className={linkClass}>
          <FolderOpen size={18} className="icon" />
          <span>Study Materials</span>
        </NavLink>
        <NavLink to="/teacher/assignments" className={linkClass}>
          <FileCheck2 size={18} className="icon" />
          <span>Assignments</span>
        </NavLink>
        <NavLink to="/teacher/attendance" className={linkClass}>
          <CalendarCheck2 size={18} className="icon" />
          <span>Attendance</span>
        </NavLink>
        <NavLink to="/teacher/marks" className={linkClass}>
          <Award size={18} className="icon" />
          <span>Marks & Performance</span>
        </NavLink>
        <NavLink to="/teacher/profile" className={linkClass}>
          <UserCheck size={18} className="icon" />
          <span>Profile</span>
        </NavLink>
      </nav>

      <div className="admin-sidebar__footer">
        <button
          type="button"
          className="admin-sidebar__logout-btn"
          onClick={handleLogout}
          title="Sign out of Teacher session"
        >
          <LogOut size={18} className="icon" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default TeacherSidebar;
