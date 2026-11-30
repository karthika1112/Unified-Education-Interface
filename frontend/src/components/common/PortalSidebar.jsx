import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLayout } from '../../context/LayoutContext.jsx';
import BrandLogo from './BrandLogo.jsx';
import '../Sidebar.css';

/**
 * Shared responsive, collapsible sidebar shell for Admin, Teacher, and Student portals.
 */
const PortalSidebar = ({
  portalSubtitle,
  sectionLabel = 'Navigation',
  navItems = [],
  logoutTitle = 'Sign out',
}) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const {
    isSidebarCollapsed,
    isMobileSidebarOpen,
    toggleSidebarCollapse,
    closeMobileSidebar,
  } = useLayout();

  const handleLogout = async () => {
    closeMobileSidebar();
    try {
      await logout();
      navigate('/login');
    } catch {
      window.location.href = '/login';
    }
  };

  const linkClass = ({ isActive }) =>
    `uei-sidebar__link${isActive ? ' active' : ''}`;

  return (
    <>
      {/* Mobile dark backdrop */}
      {isMobileSidebarOpen && (
        <div
          className="uei-sidebar-backdrop"
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />
      )}

      <aside
        className={`uei-sidebar${isSidebarCollapsed ? ' is-collapsed' : ''}${
          isMobileSidebarOpen ? ' is-mobile-open' : ''
        }`}
        aria-label={`${portalSubtitle} Navigation`}
      >
        {/* Brand Header */}
        <div className="uei-sidebar__header">
          <div className="uei-sidebar__brand">
            {isSidebarCollapsed ? (
              <BrandLogo variant="white" size="sm" showSubtitle={false} />
            ) : (
              <BrandLogo
                variant="white"
                size="sm"
                subtitle={portalSubtitle}
              />
            )}
          </div>

          <button
            type="button"
            className="uei-sidebar__collapse-btn"
            onClick={toggleSidebarCollapse}
            title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen size={17} />
            ) : (
              <PanelLeftClose size={17} />
            )}
          </button>

          <button
            type="button"
            className="uei-sidebar__mobile-close"
            onClick={closeMobileSidebar}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        {!isSidebarCollapsed && (
          <div className="uei-sidebar__section-title">{sectionLabel}</div>
        )}

        {/* Navigation Links */}
        <nav className="uei-sidebar__nav">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={linkClass}
              title={isSidebarCollapsed ? label : undefined}
              data-tooltip={label}
              onClick={closeMobileSidebar}
            >
              <Icon size={18} className="uei-sidebar__icon" />
              <span className="uei-sidebar__label">{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout Footer */}
        <div className="uei-sidebar__footer">
          <button
            type="button"
            className="uei-sidebar__logout-btn"
            onClick={handleLogout}
            title={isSidebarCollapsed ? 'Sign Out' : logoutTitle}
            data-tooltip="Sign Out"
          >
            <LogOut size={18} className="uei-sidebar__icon" />
            <span className="uei-sidebar__label">Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default PortalSidebar;
