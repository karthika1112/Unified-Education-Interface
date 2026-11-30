import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { getAnnouncements, createAnnouncement, updateAnnouncement, setAnnouncementStatus } from '../api/adminApi.js';
import { Plus, Search, Edit2, CheckCircle2, XCircle, Megaphone, AlertCircle, X, Calendar } from 'lucide-react';
import './UserManagement.css';

const PAGE_SIZE = 10;

const AnnouncementManagement = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editAnn, setEditAnn] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '', targetAudience: 'all' });
  const [formError, setFormError] = useState('');
  const [confirmData, setConfirmData] = useState({ isOpen: false, ann: null });

  // Debounced search
  const [searchTerm, setSearchTerm] = useState('');
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAnnouncements({ page, limit: PAGE_SIZE, search });
      setAnnouncements(data.announcements || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load announcements');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const handleOpenCreate = () => {
    setEditAnn(null);
    setFormData({ title: '', content: '', targetAudience: 'all' });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (ann) => {
    setEditAnn(ann);
    setFormData({
      title: ann.title,
      content: ann.content,
      targetAudience: ann.targetAudience || 'all',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      if (editAnn) {
        await updateAnnouncement(editAnn._id, formData);
      } else {
        await createAnnouncement(formData);
      }
      setShowModal(false);
      fetchAnnouncements();
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Failed to save announcement');
    }
  };

  const handleToggleStatus = async () => {
    if (!confirmData.ann?._id) return;
    try {
      await setAnnouncementStatus(confirmData.ann._id, !confirmData.ann.isActive);
      setConfirmData({ isOpen: false, ann: null });
      fetchAnnouncements();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update announcement status');
      setConfirmData({ isOpen: false, ann: null });
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;

  return (
    <div className="admin-dashboard-layout">
      <Sidebar />
      <div className="admin-main">
        <Header title="Announcements Management" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Campus Announcements</h2>
                <p>Broadcast institutional notices, academic circulars, and campus updates</p>
              </div>
              <button type="button" className="btn-primary" onClick={handleOpenCreate}>
                <Plus size={16} /> Broadcast Announcement
              </button>
            </div>

            {error && (
              <div className="error-banner">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="mgmt-card">
              <div className="mgmt-controls">
                <div className="search-input-wrapper">
                  <Search size={16} className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search announcements by title or content..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="control-input"
                  />
                </div>
              </div>

              <div className="table-responsive">
                <table className="mgmt-table">
                  <thead>
                    <tr>
                      <th>Notice & Content</th>
                      <th>Target Audience</th>
                      <th>Published Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr className="table-loading-row">
                        <td colSpan="5">Loading announcements...</td>
                      </tr>
                    ) : announcements.length === 0 ? (
                      <tr>
                        <td colSpan="5">
                          <div className="table-empty-state">
                            <Megaphone size={40} strokeWidth={1.5} />
                            <h4>No announcements yet</h4>
                            <p>Broadcast important academic schedules, news, or campus notifications.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      announcements.map((ann) => (
                        <tr key={ann._id}>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', maxWidth: '420px' }}>
                              <strong style={{ color: 'var(--color-text)', fontSize: '0.95rem' }}>
                                {ann.title}
                              </strong>
                              <span style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem', lineHeight: 1.4 }}>
                                {ann.content.length > 100 ? `${ann.content.substring(0, 100)}...` : ann.content}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className={`role-badge ${ann.targetAudience === 'teachers' ? 'teacher' : ann.targetAudience === 'students' ? 'student' : 'admin'}`}>
                              {ann.targetAudience === 'all' ? 'Entire Campus' : ann.targetAudience}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                              <Calendar size={14} />
                              <span>{ann.publishedAt ? new Date(ann.publishedAt).toLocaleDateString() : '—'}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`status-badge ${ann.isActive ? 'active' : 'inactive'}`}>
                              <span className="status-dot" />
                              {ann.isActive ? 'Active' : 'Archived'}
                            </span>
                          </td>
                          <td>
                            <div className="actions-cell">
                              <button
                                type="button"
                                className="btn-icon"
                                title="Edit announcement"
                                onClick={() => handleOpenEdit(ann)}
                              >
                                <Edit2 size={15} />
                              </button>
                              <button
                                type="button"
                                className={`btn-icon ${ann.isActive ? 'danger' : 'success'}`}
                                title={ann.isActive ? 'Archive announcement' : 'Activate announcement'}
                                onClick={() => setConfirmData({ isOpen: true, ann })}
                              >
                                {ann.isActive ? <XCircle size={15} /> : <CheckCircle2 size={15} />}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mgmt-pagination">
                <span>
                  Showing page {page} of {totalPages} ({total} announcements)
                </span>
                <div className="pagination-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page <= 1}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                    disabled={page >= totalPages}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Announcement Form Modal */}
          {showModal && (
            <div className="modal-backdrop">
              <div className="modal-card">
                <div className="modal-header">
                  <h3>{editAnn ? 'Edit Announcement' : 'New Campus Announcement'}</h3>
                  <button type="button" className="modal-close-btn" onClick={() => setShowModal(false)}>
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleSave}>
                  <div className="modal-body">
                    {formError && (
                      <div className="error-banner">
                        <AlertCircle size={16} />
                        <span>{formError}</span>
                      </div>
                    )}

                    <div className="form-field">
                      <label>Announcement Headline *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. End-Term Examination Schedule Released"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      />
                    </div>

                    <div className="form-field">
                      <label>Target Audience *</label>
                      <select
                        className="form-input"
                        value={formData.targetAudience}
                        onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                      >
                        <option value="all">All Members (Students & Faculty)</option>
                        <option value="students">Students Only</option>
                        <option value="teachers">Faculty / Teachers Only</option>
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Message Content *</label>
                      <textarea
                        className="form-input"
                        rows="4"
                        placeholder="Detail the complete notification message..."
                        required
                        value={formData.content}
                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setShowModal(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      {editAnn ? 'Update Announcement' : 'Publish Announcement'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <ConfirmDialog
            isOpen={confirmData.isOpen}
            title={confirmData.ann?.isActive ? 'Archive Announcement' : 'Activate Announcement'}
            message={`Are you sure you want to ${
              confirmData.ann?.isActive ? 'archive' : 'publish'
            } "${confirmData.ann?.title}"?`}
            onConfirm={handleToggleStatus}
            onCancel={() => setConfirmData({ isOpen: false, ann: null })}
          />
        </main>
      </div>
    </div>
  );
};

export default AnnouncementManagement;
