import React, { useState, useEffect } from 'react';
import Header from './Header.jsx';
import StudentSidebar from './StudentSidebar.jsx';
import { getProfile, updateProfile, changePassword } from '../api/adminApi.js';
import { User, Key, CheckCircle, AlertCircle } from 'lucide-react';
import './UserManagement.css';

const StudentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [pwdMsg, setPwdMsg] = useState({ type: '', text: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  const [profileData, setProfileData] = useState({ fullName: '', email: '' });
  const [pwdData, setPwdData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  useEffect(() => {
    let isMounted = true;
    const loadProfile = async () => {
      try {
        const data = await getProfile();
        if (isMounted) {
          setProfile(data);
          setProfileData({ fullName: data.fullName || '', email: data.email || '' });
        }
      } catch (err) {
        if (isMounted) {
          setProfileMsg({
            type: 'error',
            text: err.response?.data?.message || err.message || 'Failed to load profile record',
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    loadProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });

    if (!profileData.fullName.trim() || profileData.fullName.trim().length < 2) {
      setProfileMsg({ type: 'error', text: 'Full name must be at least 2 characters' });
      return;
    }

    setSavingProfile(true);
    try {
      const updated = await updateProfile({
        fullName: profileData.fullName.trim(),
        email: profileData.email.trim(),
      });
      setProfile(updated);
      setProfileMsg({ type: 'success', text: 'Student profile updated successfully.' });
    } catch (err) {
      setProfileMsg({
        type: 'error',
        text: err.response?.data?.message || err.message || 'Failed to update profile details',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMsg({ type: '', text: '' });

    if (pwdData.newPassword !== pwdData.confirmPassword) {
      setPwdMsg({ type: 'error', text: 'New password and confirm password do not match' });
      return;
    }

    if (pwdData.newPassword.length < 6) {
      setPwdMsg({ type: 'error', text: 'New password must be at least 6 characters long' });
      return;
    }

    setSavingPwd(true);
    try {
      await changePassword({
        currentPassword: pwdData.currentPassword,
        newPassword: pwdData.newPassword,
      });
      setPwdMsg({ type: 'success', text: 'Password updated successfully.' });
      setPwdData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwdMsg({
        type: 'error',
        text: err.response?.data?.message || err.message || 'Failed to update password',
      });
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="admin-dashboard-layout">
      <StudentSidebar />
      <div className="admin-main">
        <Header title="Student Profile" />
        <main className="admin-content-area">
          <div className="mgmt-container" style={{ maxWidth: '980px' }}>
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Student Profile & Security</h2>
                <p>Manage your personal account details and password credentials</p>
              </div>
            </div>

            {loading ? (
              <div className="mgmt-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--primary-600)' }}>
                Loading profile details...
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '1.5rem' }}>
                {/* Personal Information Card */}
                <div className="mgmt-card" style={{ padding: '1.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '1rem' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'var(--primary-50)', color: 'var(--primary-600)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <User size={20} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--color-text)' }}>Personal Information</h3>
                      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: 0 }}>Student identity and email address</p>
                    </div>
                  </div>

                  {profileMsg.text && (
                    <div style={{
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      marginBottom: '1.25rem',
                      fontSize: '0.85rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      backgroundColor: profileMsg.type === 'error' ? 'var(--color-danger-bg)' : 'var(--color-success-bg)',
                      color: profileMsg.type === 'error' ? 'var(--color-danger-text)' : 'var(--color-success-text)',
                      border: `1px solid ${profileMsg.type === 'error' ? '#fecaca' : '#a7f3d0'}`
                    }}>
                      {profileMsg.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
                      <span>{profileMsg.text}</span>
                    </div>
                  )}

                  <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                    <div className="form-field">
                      <label>Full Name *</label>
                      <input
                        type="text"
                        className="form-input"
                        required
                        value={profileData.fullName}
                        onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                        autoComplete="name"
                      />
                    </div>

                    <div className="form-field">
                      <label>Email Address *</label>
                      <input
                        type="email"
                        className="form-input"
                        required
                        value={profileData.email}
                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                        autoComplete="email"
                      />
                    </div>

                    <div className="form-field">
                      <label>Account Role</label>
                      <input
                        type="text"
                        className="form-input"
                        disabled
                        value={profile?.role ? profile.role.toUpperCase() : 'STUDENT'}
                        style={{ backgroundColor: '#f8fafc', color: 'var(--color-text-muted)', cursor: 'not-allowed' }}
                      />
                    </div>

                    <div className="form-field">
                      <label>Account Status</label>
                      <div>
                        <span className={`status-badge ${profile?.isActive ? 'active' : 'inactive'}`}>
                          <span className="status-dot" />
                          {profile?.isActive ? 'Active Student' : 'Inactive'}
                        </span>
                      </div>
                    </div>

                    <div style={{ marginTop: '0.5rem' }}>
                      <button type="submit" className="btn-primary" disabled={savingProfile}>
                        {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Password / Credentials Card */}
                <div className="mgmt-card" style={{ padding: '1.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '1rem' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Key size={20} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--color-text)' }}>Security & Password</h3>
                      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: 0 }}>Update your account password</p>
                    </div>
                  </div>

                  {pwdMsg.text && (
                    <div style={{
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      marginBottom: '1.25rem',
                      fontSize: '0.85rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      backgroundColor: pwdMsg.type === 'error' ? 'var(--color-danger-bg)' : 'var(--color-success-bg)',
                      color: pwdMsg.type === 'error' ? 'var(--color-danger-text)' : 'var(--color-success-text)',
                      border: `1px solid ${pwdMsg.type === 'error' ? '#fecaca' : '#a7f3d0'}`
                    }}>
                      {pwdMsg.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
                      <span>{pwdMsg.text}</span>
                    </div>
                  )}

                  <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                    <div className="form-field">
                      <label>Current Password *</label>
                      <input
                        type="password"
                        className="form-input"
                        placeholder="••••••••••••"
                        required
                        value={pwdData.currentPassword}
                        onChange={(e) => setPwdData({ ...pwdData, currentPassword: e.target.value })}
                        autoComplete="current-password"
                      />
                    </div>

                    <div className="form-field">
                      <label>New Password *</label>
                      <input
                        type="password"
                        className="form-input"
                        placeholder="Minimum 6 characters"
                        required
                        value={pwdData.newPassword}
                        onChange={(e) => setPwdData({ ...pwdData, newPassword: e.target.value })}
                        autoComplete="new-password"
                      />
                    </div>

                    <div className="form-field">
                      <label>Confirm New Password *</label>
                      <input
                        type="password"
                        className="form-input"
                        placeholder="Re-type new password"
                        required
                        value={pwdData.confirmPassword}
                        onChange={(e) => setPwdData({ ...pwdData, confirmPassword: e.target.value })}
                        autoComplete="new-password"
                      />
                    </div>

                    <div style={{ marginTop: '0.5rem' }}>
                      <button type="submit" className="btn-primary" disabled={savingPwd}>
                        {savingPwd ? 'Updating Password...' : 'Update Password'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentProfile;
