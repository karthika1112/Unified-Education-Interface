import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LogOut } from 'lucide-react';
import './Header.css';

const Header = ({ title = 'Admin Dashboard' }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch {
      window.location.href = '/login';
    }
  };

  const initial = user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U';
  const profilePath =
    user?.role === 'teacher'
      ? '/teacher/profile'
      : user?.role === 'student'
        ? '/student/profile'
        : '/admin/profile';
  const roleBadge =
    user?.role === 'teacher'
      ? 'Teacher Portal'
      : user?.role === 'student'
        ? 'Student Portal'
        : 'Admin Control';

  return (
    <header className="admin-header">
      <div className="admin-header__left">
        <h1 className="admin-header__title">{title}</h1>
        <span className="admin-header__badge">{roleBadge}</span>
      </div>

      <div className="admin-header__right">
        <Link to={profilePath} className="admin-header__user-pill" title="View Profile">
          <div className="admin-header__avatar">{initial}</div>
          <div className="admin-header__user-details">
            <span className="admin-header__user-name">{user?.fullName || 'Administrator'}</span>
            <span className="admin-header__user-role">{user?.email || 'admin@uei.edu'}</span>
          </div>
        </Link>
        <button
          type="button"
          className="admin-header__logout-btn"
          onClick={handleLogout}
          title="Sign Out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};

export default Header;
