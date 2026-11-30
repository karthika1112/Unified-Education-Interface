import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Layers,
  BookOpen,
  UserCheck,
  Megaphone,
  UserCheck2,
  GraduationCap,
  BarChart3,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import './Sidebar.css';

const linkClass = ({ isActive }) => (isActive ? 'admin-sidebar__link active' : 'admin-sidebar__link');

const Sidebar = () => {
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
        <div className="admin-sidebar__logo-badge">
          <span>UEI</span>
        </div>
        <div className="admin-sidebar__brand-info">
          <span className="admin-sidebar__brand-title">Unified Education</span>
          <span className="admin-sidebar__brand-subtitle">Admin Workspace</span>
        </div>
      </div>

      <div className="admin-sidebar__section-title">Navigation</div>

      <nav className="admin-sidebar__nav">
        <NavLink to="/admin/dashboard" className={linkClass} end>
          <LayoutDashboard size={18} className="icon" />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/admin/users" className={linkClass}>
          <Users size={18} className="icon" />
          <span>User Management</span>
        </NavLink>
        <NavLink to="/admin/departments" className={linkClass}>
          <Layers size={18} className="icon" />
          <span>Departments</span>
        </NavLink>
        <NavLink to="/admin/subjects" className={linkClass}>
          <BookOpen size={18} className="icon" />
          <span>Subject Management</span>
        </NavLink>
        <NavLink to="/admin/assignments" className={linkClass}>
          <UserCheck2 size={18} className="icon" />
          <span>Teacher Assignments</span>
        </NavLink>
        <NavLink to="/admin/enrollments" className={linkClass}>
          <GraduationCap size={18} className="icon" />
          <span>Student Enrollments</span>
        </NavLink>
        <NavLink to="/admin/announcements" className={linkClass}>
          <Megaphone size={18} className="icon" />
          <span>Announcements</span>
        </NavLink>
        <NavLink to="/admin/reports" className={linkClass}>
          <BarChart3 size={18} className="icon" />
          <span>Reports & Analytics</span>
        </NavLink>
        <NavLink to="/admin/profile" className={linkClass}>
          <UserCheck size={18} className="icon" />
          <span>Admin Profile</span>
        </NavLink>
      </nav>

      <div className="admin-sidebar__footer">
        <button
          type="button"
          className="admin-sidebar__logout-btn"
          onClick={handleLogout}
          title="Sign out of Admin session"
        >
          <LogOut size={18} className="icon" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
