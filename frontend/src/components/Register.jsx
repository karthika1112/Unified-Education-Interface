import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Auth.css';
import axiosInstance from '../api/axiosInstance';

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
    if (!fullName.trim()) newErrors.fullName = 'Full name required';
    if (!email.trim()) newErrors.email = 'Email required';
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      newErrors.email = 'Invalid email';
    if (!role) newErrors.role = 'Role required';
    if (!password) newErrors.password = 'Password required';
    if (!confirm) newErrors.confirm = 'Please confirm your password';
    else if (password !== confirm) newErrors.confirm = "Passwords don't match";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) {
      setStatusMessage({ type: 'error', text: 'Please fix the highlighted errors before continuing.' });
      return;
    }
    if (loading) return; // prevent double submit
    setLoading(true);
    setStatusMessage(null);
    try {
      const payload = { fullName, email, password, role };
      const { data } = await axiosInstance.post('/auth/register', payload);
      // Assume backend returns a message field on success
      setStatusMessage({ type: 'success', text: data.message || 'Registration successful! You can now log in.' });
      // Optionally clear form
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
    <section className="auth-page">
      <h2 className="auth-title">Create a UEI Account</h2>
      {statusMessage && (
        <div className={`auth-feedback auth-feedback--${statusMessage.type}`} role="status">
          {statusMessage.text}
        </div>
      )}
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="fullName">Full Name</label>
          <input
            type="text"
            id="fullName"
            autoComplete="name"
            value={fullName}
            onChange={e => {
              setFullName(e.target.value);
              if (statusMessage) setStatusMessage(null);
            }}
            placeholder="John Doe"
          />
          {errors.fullName && <small className="error">{errors.fullName}</small>}
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            autoComplete="email"
            value={email}
            onChange={e => {
              setEmail(e.target.value);
              if (statusMessage) setStatusMessage(null);
            }}
            placeholder="you@example.com"
          />
          {errors.email && <small className="error">{errors.email}</small>}
        </div>

        <div className="form-group">
          <label htmlFor="role">Role</label>
          <select
            id="role"
            value={role}
            onChange={e => {
              setRole(e.target.value);
              if (statusMessage) setStatusMessage(null);
            }}
          >
            <option value="Student">Student</option>
            <option value="Teacher">Teacher</option>
          </select>
          {errors.role && <small className="error">{errors.role}</small>}
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <div className="password-wrapper">
            <input
              type={showPass ? 'text' : 'password'}
              id="password"
              autoComplete="new-password"
              value={password}
              onChange={e => {
                setPassword(e.target.value);
                if (statusMessage) setStatusMessage(null);
              }}
              placeholder="••••••••"
            />
            <button
              type="button"
              className="toggle-pass"
              onClick={() => setShowPass(!showPass)}
            >
              {showPass ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && <small className="error">{errors.password}</small>}
        </div>

        <div className="form-group">
          <label htmlFor="confirm">Confirm Password</label>
          <input
            type={showPass ? 'text' : 'password'}
            id="confirm"
            autoComplete="new-password"
            value={confirm}
            onChange={e => {
              setConfirm(e.target.value);
              if (statusMessage) setStatusMessage(null);
            }}
            placeholder="••••••••"
          />
          {errors.confirm && <small className="error">{errors.confirm}</small>}
        </div>

        <button type="submit" className="btn btn--primary" disabled={loading}>
          Register
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Login</Link>
      </p>

      <p className="auth-switch">
        <Link to="/">← Back to Home</Link>
      </p>
    </section>
  );
};

export default Register;
