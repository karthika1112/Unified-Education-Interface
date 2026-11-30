import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  UserPlus,
} from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import BrandLogo from './common/BrandLogo.jsx';
import './Auth.css';

const Register = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Student');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      newErrors.email = 'Please enter a valid email address';
    if (!role) newErrors.role = 'Role is required';
    if (!password) newErrors.password = 'Password is required';
    if (!confirm) newErrors.confirm = 'Please confirm your password';
    else if (password !== confirm) newErrors.confirm = "Passwords don't match";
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
    if (loading) return;
    setLoading(true);
    setStatusMessage(null);
    try {
      const payload = { fullName: fullName.trim(), email: email.trim(), password, role };
      const { data } = await axiosInstance.post('/auth/register', payload);
      setStatusMessage({
        type: 'success',
        text: data.message || 'Registration successful! You can now log in.',
      });
      setFullName('');
      setEmail('');
      setPassword('');
      setConfirm('');
      setRole('Student');
    } catch (err) {
      let errMsg = 'Registration failed.';
      if (err.response) {
        if (err.response.status === 409) {
          errMsg = err.response.data.message || 'Email already exists.';
        } else if (err.response.data && err.response.data.message) {
          errMsg = err.response.data.message;
        }
      }
      setStatusMessage({ type: 'error', text: errMsg });
    } finally {
      setLoading(false);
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
              Join Unified Education Interface
            </h2>
            <p className="uei-auth-visual__desc">
              Create your Student or Teacher account to collaborate, manage coursework, and track
              academic progress in one unified workspace.
            </p>
          </div>

          <div className="uei-auth-visual__illustration">
            <img
              src="/assets/illustrations/benefits-collaboration.svg"
              alt="Connected learning and academic collaboration illustration"
            />
          </div>

          <ul className="uei-auth-visual__highlights">
            <li>
              <CheckCircle2 size={16} />
              <span>Instant access to your role-tailored portal</span>
            </li>
            <li>
              <CheckCircle2 size={16} />
              <span>Organized study materials and coursework</span>
            </li>
            <li>
              <CheckCircle2 size={16} />
              <span>Transparent attendance &amp; marks tracking</span>
            </li>
          </ul>
        </aside>

        {/* Right Form Panel */}
        <div className="uei-auth-form-panel">
          <div className="uei-auth-form-panel__header">
            <div className="uei-auth-form-panel__mobile-logo">
              <BrandLogo variant="full" size="sm" />
            </div>
            <h1 className="uei-auth-form-panel__title">Create a UEI Account</h1>
            <p className="uei-auth-form-panel__subtitle">
              Fill in your details below to register as a Student or Teacher.
            </p>
          </div>

          {statusMessage && (
            <div
              className={`uei-auth-feedback uei-auth-feedback--${statusMessage.type}`}
              role="status"
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
              ) : (
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          <form className="uei-auth-form" onSubmit={handleSubmit} noValidate>
            <div className="uei-field">
              <label htmlFor="fullName" className="uei-label">
                Full Name
              </label>
              <div className="uei-auth-input-wrap">
                <User size={17} className="uei-auth-input-icon" />
                <input
                  type="text"
                  id="fullName"
                  className="uei-input uei-auth-input--with-icon"
                  autoComplete="name"
                  value={fullName}
                  disabled={loading}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                    if (statusMessage) setStatusMessage(null);
                  }}
                  placeholder="John Doe"
                />
              </div>
              {errors.fullName && <small className="uei-field-error">{errors.fullName}</small>}
            </div>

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
                  autoComplete="email"
                  value={email}
                  disabled={loading}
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
              <label htmlFor="role" className="uei-label">
                Account Role
              </label>
              <select
                id="role"
                className="uei-select"
                value={role}
                disabled={loading}
                onChange={(e) => {
                  setRole(e.target.value);
                  if (errors.role) setErrors((prev) => ({ ...prev, role: '' }));
                  if (statusMessage) setStatusMessage(null);
                }}
              >
                <option value="Student">Student</option>
                <option value="Teacher">Teacher</option>
              </select>
              {errors.role && <small className="uei-field-error">{errors.role}</small>}
            </div>

            <div className="uei-field">
              <label htmlFor="password" className="uei-label">
                Password
              </label>
              <div className="uei-auth-input-wrap">
                <Lock size={17} className="uei-auth-input-icon" />
                <input
                  type={showPass ? 'text' : 'password'}
                  id="password"
                  className="uei-input uei-auth-input--with-icon uei-auth-input--with-toggle"
                  autoComplete="new-password"
                  value={password}
                  disabled={loading}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    if (statusMessage) setStatusMessage(null);
                  }}
                  placeholder="Create a password"
                />
                <button
                  type="button"
                  className="uei-auth-pass-toggle"
                  disabled={loading}
                  onClick={() => setShowPass((prev) => !prev)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  title={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <small className="uei-field-error">{errors.password}</small>}
            </div>

            <div className="uei-field">
              <label htmlFor="confirm" className="uei-label">
                Confirm Password
              </label>
              <div className="uei-auth-input-wrap">
                <Lock size={17} className="uei-auth-input-icon" />
                <input
                  type={showPass ? 'text' : 'password'}
                  id="confirm"
                  className="uei-input uei-auth-input--with-icon"
                  autoComplete="new-password"
                  value={confirm}
                  disabled={loading}
                  onChange={(e) => {
                    setConfirm(e.target.value);
                    if (errors.confirm) setErrors((prev) => ({ ...prev, confirm: '' }));
                    if (statusMessage) setStatusMessage(null);
                  }}
                  placeholder="Confirm your password"
                />
              </div>
              {errors.confirm && <small className="uei-field-error">{errors.confirm}</small>}
            </div>

            <button
              type="submit"
              className="uei-btn uei-btn--primary uei-btn--lg uei-auth-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="uei-auth-spin" />
                  <span>Creating account…</span>
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  <span>Create Account</span>
                </>
              )}
            </button>
          </form>

          <div className="uei-auth-links">
            <p>
              Already have an account? <Link to="/login">Sign in</Link>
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

export default Register;
