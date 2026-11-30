import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLayout } from '../context/LayoutContext.jsx';
import { Menu, ChevronDown, UserCheck, LogOut, ChevronRight } from 'lucide-react';
import './Header.css';

const ROLE_META = {
  admin: {
    profilePath: '/admin/profile',
    profileLabel: 'Admin Profile',
    badge: 'Admin Control',
    portalName: 'Admin Portal',
  },
  teacher: {
    profilePath: '/teacher/profile',
    profileLabel: 'Teacher Profile',
    badge: 'Teacher Portal',
    portalName: 'Instructor Portal',
  },
  student: {
    profilePath: '/student/profile',
    profileLabel: 'Student Profile',
    badge: 'Student Portal',
    portalName: 'Learning Portal',
  },
};

const Header = ({ title = 'Dashboard' }) => {
  const { user, logout } = useAuth();
  const { toggleMobileSidebar } = useLayout();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const roleMeta = ROLE_META[user?.role] || ROLE_META.admin;
  const initial = user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U';

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    try {
      await logout();
      navigate('/login');
    } catch {
      window.location.href = '/login';
    }
  };

  return (
    <header className="admin-header">
      <div className="admin-header__left">
        <button
          type="button"
          className="admin-header__menu-btn"
          onClick={toggleMobileSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="admin-header__heading-group">
          <div className="admin-header__breadcrumb">
            <span>{roleMeta.portalName}</span>
            <ChevronRight size={13} />
            <span>{title}</span>
          </div>
          <h1 className="admin-header__title">{title}</h1>
        </div>

        <span className="admin-header__badge">{roleMeta.badge}</span>
      </div>

      <div className="admin-header__right">
        <div className="uei-dropdown" ref={dropdownRef}>
          <button
            type="button"
            className="admin-header__user-pill"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            title="Account menu"
          >
            <div className="admin-header__avatar">{initial}</div>
            <div className="admin-header__user-details">
              <span className="admin-header__user-name">
                {user?.fullName || 'UEI User'}
              </span>
              <span className="admin-header__user-role">
                {user?.email || ''}
              </span>
            </div>
            <ChevronDown
              size={15}
              className={`admin-header__chevron${menuOpen ? ' is-open' : ''}`}
            />
          </button>

          {menuOpen && (
            <div className="uei-dropdown__menu admin-header__dropdown" role="menu">
              <div className="admin-header__dropdown-head">
                <span className="admin-header__dropdown-name">
                  {user?.fullName || 'UEI User'}
                </span>
                <span className="admin-header__dropdown-email">
                  {user?.email || ''}
                </span>
              </div>
              <div className="admin-header__dropdown-divider" />
              <Link
                to={roleMeta.profilePath}
                className="uei-dropdown__item"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
              >
                <UserCheck size={16} />
                <span>{roleMeta.profileLabel}</span>
              </Link>
              <button
                type="button"
                className="uei-dropdown__item admin-header__dropdown-logout"
                role="menuitem"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
