import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogIn, ArrowRight, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import BrandLogo from './common/BrandLogo.jsx';
import './Navbar.css';

const ROLE_DASHBOARD_MAP = {
  admin: '/admin/dashboard',
  teacher: '/teacher/dashboard',
  student: '/student/dashboard',
};

const Navbar = () => {
  const { user, isAuthenticated, isInitializing } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (isInitializing) return null;

  const handleSectionLink = (e, sectionId) => {
    e.preventDefault();
    setMobileOpen(false);
    if (pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    const el = document.getElementById(sectionId);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const dashboardRoute = ROLE_DASHBOARD_MAP[user?.role] || '/';

  return (
    <header className="uei-navbar-wrap">
      <nav className="uei-navbar" aria-label="Public Navigation">
        <Link
          to="/"
          className="uei-navbar__brand"
          onClick={() => setMobileOpen(false)}
          aria-label="Unified Education Interface Home"
        >
          <BrandLogo variant="full" size="sm" />
        </Link>

        {/* Desktop Links */}
        <ul className="uei-navbar__links">
          <li>
            <a href="#home" onClick={(e) => handleSectionLink(e, 'home')}>
              Home
            </a>
          </li>
          <li>
            <a href="#about" onClick={(e) => handleSectionLink(e, 'about')}>
              About
            </a>
          </li>
          <li>
            <a href="#features" onClick={(e) => handleSectionLink(e, 'features')}>
              Features
            </a>
          </li>
          <li>
            <a href="#contact" onClick={(e) => handleSectionLink(e, 'contact')}>
              Contact
            </a>
          </li>
        </ul>

        {/* Desktop Auth Actions */}
        <div className="uei-navbar__actions">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="uei-btn uei-btn--ghost">
                <LogIn size={16} />
                <span>Login</span>
              </Link>
              <Link to="/register" className="uei-btn uei-btn--primary">
                <span>Get Started</span>
                <ArrowRight size={16} />
              </Link>
            </>
          ) : (
            <Link to={dashboardRoute} className="uei-btn uei-btn--primary">
              <LayoutDashboard size={16} />
              <span>Go to Dashboard</span>
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="uei-navbar__toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="uei-navbar__mobile-menu">
          <a href="#home" onClick={(e) => handleSectionLink(e, 'home')}>
            Home
          </a>
          <a href="#about" onClick={(e) => handleSectionLink(e, 'about')}>
            About
          </a>
          <a href="#features" onClick={(e) => handleSectionLink(e, 'features')}>
            Features
          </a>
          <a href="#contact" onClick={(e) => handleSectionLink(e, 'contact')}>
            Contact
          </a>
          <div className="uei-navbar__mobile-actions">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="uei-btn uei-btn--outline"
                  onClick={() => setMobileOpen(false)}
                >
                  <LogIn size={16} />
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  className="uei-btn uei-btn--primary"
                  onClick={() => setMobileOpen(false)}
                >
                  <span>Get Started</span>
                  <ArrowRight size={16} />
                </Link>
              </>
            ) : (
              <Link
                to={dashboardRoute}
                className="uei-btn uei-btn--primary"
                onClick={() => setMobileOpen(false)}
              >
                <LayoutDashboard size={16} />
                <span>Go to Dashboard</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
