import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import './UserFormModal.css';

const EMPTY_DATA = {};

const UserFormModal = ({ isOpen, mode, initialData = EMPTY_DATA, onSubmit, onClose, loading }) => {
  const safeInitial = initialData || EMPTY_DATA;
  const initialId = safeInitial._id || safeInitial.id || '';
  const initialFullName = safeInitial.fullName || '';
  const initialEmail = safeInitial.email || '';
  const initialRole = safeInitial.role || 'student';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFullName(initialFullName);
      setEmail(initialEmail);
      setPassword('');
      setRole(initialRole);
      setErrorMsg('');
      setSubmitting(false);
    }
  }, [isOpen, mode, initialId, initialFullName, initialEmail, initialRole]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const payload = { fullName: fullName.trim(), email: email.trim().toLowerCase() };
    if (mode === 'create') {
      payload.password = password;
      payload.role = role;
    }
    setSubmitting(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h3>{mode === 'create' ? 'Create New User' : 'Edit User Details'}</h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {errorMsg && (
              <div className="error-banner">
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="form-field">
              <label>Full Name *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Dr. Jane Doe or Alex Smith"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                minLength={2}
                autoComplete="name"
              />
            </div>

            <div className="form-field">
              <label>Email Address *</label>
              <input
                type="email"
                className="form-input"
                placeholder="user@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            {mode === 'create' && (
              <>
                <div className="form-field">
                  <label>Initial Password *</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete="new-password"
                  />
                </div>

                <div className="form-field">
                  <label>Role Assignment *</label>
                  <select
                    className="form-input"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    required
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher / Faculty</option>
                  </select>
                </div>
              </>
            )}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={loading || submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || submitting}
            >
              {loading || submitting ? 'Saving...' : mode === 'create' ? 'Create User' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserFormModal;
