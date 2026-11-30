import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Auth.css';

const ROLE_DASHBOARD_ROUTES = {
  admin: '/admin/dashboard',
  teacher: '/teacher/dashboard',
  student: '/student/dashboard',
};

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = 'Email required';
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) newErrors.email = 'Invalid email';
    if (!password) newErrors.password = 'Password required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      setStatusMessage({
        type: 'error',
        text: 'Please fix the highlighted errors before continuing.',
      });
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const authenticatedUser = await login({
        email: email.trim(),
        password,
      });
      const targetRoute = ROLE_DASHBOARD_ROUTES[authenticatedUser?.role] || '/';
      navigate(targetRoute, { replace: true });
    } catch (error) {
      const backendMessage =
        error.response?.data?.message ||
        'Unable to connect to the authentication server. Please try again.';
      setStatusMessage({
        type: 'error',
        text: backendMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <h2 className="auth-title">Login to UEI</h2>
      {statusMessage && (
        <div className={`auth-feedback auth-feedback--${statusMessage.type}`} role="status">
          {statusMessage.text}
        </div>
      )}
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            autoComplete="username"
            value={email}
            disabled={isSubmitting}
            onChange={(e) => {
              setEmail(e.target.value);
              if (statusMessage) setStatusMessage(null);
            }}
            placeholder="you@example.com"
          />
          {errors.email && <small className="error">{errors.email}</small>}
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <div className="password-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              autoComplete="current-password"
              value={password}
              disabled={isSubmitting}
              onChange={(e) => {
                setPassword(e.target.value);
                if (statusMessage) setStatusMessage(null);
              }}
              placeholder="••••••••"
            />
            <button
              type="button"
              className="toggle-pass"
              disabled={isSubmitting}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && <small className="error">{errors.password}</small>}
        </div>
        <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p className="auth-switch">
        Don't have an account? <Link to="/register">Register</Link>
      </p>
      <p className="auth-switch">
        <Link to="/">← Back to Home</Link>
      </p>
    </section>
  );
};

export default Login;
