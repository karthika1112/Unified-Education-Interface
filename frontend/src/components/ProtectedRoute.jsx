import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * ProtectedRoute ensures that only authenticated users with the required role(s)
 * can access the wrapped component. If the user is not authenticated they are
 * redirected to /login. If they are authenticated but lack the required role,
 * they are redirected to the root (or could be a "not authorized" page).
 */
const ProtectedRoute = ({ allowedRoles = [], children }) => {
  const { isAuthenticated, user, isInitializing } = useAuth();

  // While the auth provider is restoring the session we show nothing – the
  // provider already renders a loading screen, but we guard against flicker.
  if (isInitializing) {
    return null;
  }

  if (!isAuthenticated) {
    // Not logged in – go to login page
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    // Authenticated but not authorized for this route
    return <Navigate to="/" replace />;
  }

  // All good – render the protected component tree
  return children;
};

export default ProtectedRoute;