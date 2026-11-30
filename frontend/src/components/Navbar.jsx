import React from 'react';
import './Navbar.css';
import { Home, Info, List, Mail, LogIn, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Navbar = () => {
  const { user, isAuthenticated, isInitializing, logout } = useAuth();
  // Hide navbar while auth state is being restored
  if (isInitializing) return null;

  return (
    <nav className="navbar">
      <div className="navbar__logo">
        {/* Placeholder logo – could be an SVG or text */}
        <span className="logo-text">UEI</span>
      </div>
      <ul className="navbar__links">
        <li><a href="#home"><Home size={16} /> Home</a></li>
        <li><a href="#about"><Info size={16} /> About</a></li>
        <li><a href="#features"><List size={16} /> Features</a></li>
        <li><a href="#contact"><Mail size={16} /> Contact</a></li>
        {/* Admin-only link */}
        {!isInitializing && isAuthenticated && user?.role === 'admin' && (
          <li><Link to="/admin/users"><List size={16} /> User Management</Link></li>
        )}
      </ul>
      {/* Authentication controls */}
      { !isAuthenticated ? (
        <Link to="/login" className="navbar__login">
          <LogIn size={16} /> Login
        </Link>
      ) : (
        <button onClick={logout} className="navbar__login btn btn--secondary">
          <LogOut size={16} /> Logout
        </button>
      )}
    </nav>
  );
};

export default Navbar;
