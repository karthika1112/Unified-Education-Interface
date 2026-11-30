import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowLeft, Loader2, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import BrandLogo from './common/BrandLogo.jsx';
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
    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) newErrors.email = 'Please enter a valid email address';
    if (!password) newErrors.password = 'Password is required';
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
    <section className="uei-auth-shell">
      <div className="uei-auth-card">
        {/* Left Visual Panel */}
        <aside className="uei-auth-visual">
          <div className="uei-auth-visual__copy">
            <BrandLogo variant="white" size="md" />
            <h2 className="uei-auth-visual__title">
              Welcome Back to Your Learning Community
            </h2>
            <p className="uei-auth-visual__desc">
              Sign in to access your role-specific workspace for courses, study materials,
              attendance, and academic performance.
            </p>
          </div>

          <div className="uei-auth-visual__illustration">
            <img
              src="/assets/illustrations/hero-learning-community.svg"
              alt="Unified Education Interface digital learning community"
            />
          </div>

          <ul className="uei-auth-visual__highlights">
            <li>
              <CheckCircle2 size={16} />
              <span>Dedicated Admin, Teacher &amp; Student Portals</span>
            </li>
            <li>
              <CheckCircle2 size={16} />
              <span>Secure JWT-Protected Academic Access</span>
            </li>
            <li>
              <CheckCircle2 size={16} />
              <span>Real-Time Coursework, Attendance &amp; Marks</span>
            </li>
          </ul>
        </aside>

        {/* Right Form Panel */}
        <div className="uei-auth-form-panel">
          <div className="uei-auth-form-panel__header">
            <div className="uei-auth-form-panel__mobile-logo">
              <BrandLogo variant="full" size="sm" />
            </div>
            <h1 className="uei-auth-form-panel__title">Sign in to UEI</h1>
            <p className="uei-auth-form-panel__subtitle">
              Enter your account credentials to continue to your dashboard.
            </p>
          </div>

          {statusMessage && (
            <div
              className={`uei-auth-feedback uei-auth-feedback--${statusMessage.type}`}
              role="status"
            >
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{statusMessage.text}</span>
            </div>
          )}

          <form className="uei-auth-form" onSubmit={handleSubmit} noValidate>
            <div className="uei-field">
              <label htmlFor="email" className="uei-label">
                Email Address
              </label>
              <div className="uei-auth-input-wrap">
                <Mail size={17} className="uei-auth-input-icon" />
                <input
                  type="email"
                  id="email"
                  className="uei-input uei-auth-input--with-icon"
                  autoComplete="username"
                  value={email}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    if (statusMessage) setStatusMessage(null);
                  }}
                  placeholder="you@example.com"
                />
              </div>
              {errors.email && <small className="uei-field-error">{errors.email}</small>}
            </div>

            <div className="uei-field">
              <label htmlFor="password" className="uei-label">
                Password
              </label>
              <div className="uei-auth-input-wrap">
                <Lock size={17} className="uei-auth-input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  className="uei-input uei-auth-input--with-icon uei-auth-input--with-toggle"
                  autoComplete="current-password"
                  value={password}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    if (statusMessage) setStatusMessage(null);
                  }}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="uei-auth-pass-toggle"
                  disabled={isSubmitting}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <small className="uei-field-error">{errors.password}</small>}
            </div>

            <button
              type="submit"
              className="uei-btn uei-btn--primary uei-btn--lg uei-auth-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="uei-auth-spin" />
                  <span>Signing in…</span>
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          <div className="uei-auth-links">
            <p>
              Don&apos;t have an account? <Link to="/register">Create an account</Link>
            </p>
            <Link to="/" className="uei-auth-back-link">
              <ArrowLeft size={15} />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Login;
