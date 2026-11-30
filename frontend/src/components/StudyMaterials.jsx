import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import TeacherSidebar from './TeacherSidebar.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import {
  getTeacherMaterials,
  uploadTeacherMaterial,
  updateTeacherMaterial,
  deleteTeacherMaterial,
  downloadMaterialFile,
  getTeacherMySubjects,
} from '../api/adminApi.js';
import {
  Upload,
  Plus,
  Search,
  FileText,
  Trash2,
  Edit2,
  Download,
  AlertCircle,
  X,
  File,
  Layers,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import './UserManagement.css';

const StudyMaterials = () => {
  const [materials, setMaterials] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');

  // Upload/Edit Modal states
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formSubjectId, setFormSubjectId] = useState('');
  const [formFile, setFormFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [modalError, setModalError] = useState('');

  // Delete Confirm Dialog state
  const [confirmData, setConfirmData] = useState({ isOpen: false, item: null });

  // Fetch teacher's assigned subjects
  const fetchAssignedSubjects = useCallback(async () => {
    try {
      const data = await getTeacherMySubjects();
      setSubjects(data.subjects || []);
    } catch {
      // non-fatal
    }
  }, []);

  // Fetch materials with search & filter
  const fetchMaterials = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        ...(subjectFilter && { subjectId: subjectFilter }),
        ...(searchTerm && { search: searchTerm }),
      };
      const data = await getTeacherMaterials(params);
      setMaterials(data.materials || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load study materials');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, searchTerm]);

  useEffect(() => {
    fetchAssignedSubjects();
  }, [fetchAssignedSubjects]);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const handleOpenUpload = () => {
    setEditItem(null);
    setFormTitle('');
    setFormDescription('');
    setFormSubjectId(subjects[0]?._id || '');
    setFormFile(null);
    setModalError('');
    setShowUploadModal(true);
  };

  const handleOpenEdit = (item) => {
    setEditItem(item);
    setFormTitle(item.title);
    setFormDescription(item.description || '');
    setFormSubjectId(item.subject?._id || item.subject || '');
    setFormFile(null);
    setModalError('');
    setShowUploadModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    if (editItem) {
      // Update metadata
      try {
        setUploading(true);
        await updateTeacherMaterial(editItem._id, {
          title: formTitle,
          description: formDescription,
        });
        setShowUploadModal(false);
        setSuccessMsg('Material details updated successfully.');
        setTimeout(() => setSuccessMsg(''), 4000);
        fetchMaterials();
      } catch (err) {
        setModalError(err.response?.data?.message || err.message || 'Failed to update material');
      } finally {
        setUploading(false);
      }
    } else {
      // New File Upload
      if (!formFile) {
        setModalError('Please choose a file to upload');
        return;
      }
      if (!formSubjectId) {
        setModalError('Please select a subject for this material');
        return;
      }

      const formData = new FormData();
      formData.append('title', formTitle);
      formData.append('description', formDescription);
      formData.append('subjectId', formSubjectId);
      formData.append('file', formFile);

      try {
        setUploading(true);
        await uploadTeacherMaterial(formData);
        setShowUploadModal(false);
        setSuccessMsg('Study material uploaded successfully.');
        setTimeout(() => setSuccessMsg(''), 4000);
        fetchMaterials();
      } catch (err) {
        setModalError(err.response?.data?.message || err.message || 'Failed to upload material');
      } finally {
        setUploading(false);
      }
    }
  };

  const handleDownload = async (item) => {
    try {
      setDownloadingId(item._id);
      await downloadMaterialFile(item._id, item.originalName);
    } catch (err) {
      alert(err.response?.data?.message || 'Download failed: Unauthorized or file missing.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmData.item?._id) return;
    try {
      await deleteTeacherMaterial(confirmData.item._id);
      setConfirmData({ isOpen: false, item: null });
      setSuccessMsg('Material deleted successfully.');
      setTimeout(() => setSuccessMsg(''), 4000);
      fetchMaterials();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete material');
      setConfirmData({ isOpen: false, item: null });
    }
  };

  // Helper to format file size
  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  return (
    <div className="admin-dashboard-layout">
      <TeacherSidebar />
      <div className="admin-main">
        <Header title="Course Study Materials" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Study Materials & Lecture Notes</h2>
                <p>Upload, organize, and manage course notes, presentations, and resources for your assigned subjects</p>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={handleOpenUpload}
                disabled={subjects.length === 0}
                title={subjects.length === 0 ? 'You need assigned subjects to upload materials' : 'Upload File'}
              >
                <Upload size={16} /> Upload New Material
              </button>
            </div>

            {successMsg && (
              <div style={{
                padding: '0.85rem 1.25rem',
                backgroundColor: 'var(--color-success-bg)',
                color: 'var(--color-success-text)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid #a7f3d0',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.88rem'
              }}>
                <CheckCircle2 size={16} />
                <span>{successMsg}</span>
              </div>
            )}

            {error && (
              <div className="error-banner">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {subjects.length === 0 && !loading && (
              <div style={{
                padding: '1.25rem 1.5rem',
                backgroundColor: 'var(--color-warning-bg)',
                color: 'var(--color-warning-text)',
                border: '1px solid #fde68a',
                borderRadius: 'var(--radius-lg)',
                fontSize: '0.88rem',
                lineHeight: 1.5
              }}>
                <strong>No Active Subject Assignments:</strong> You cannot upload materials until university administration
                assigns accredited subjects to your teaching profile.
              </div>
            )}

            <div className="mgmt-card">
              <div className="mgmt-controls">
                <div className="search-input-wrapper">
                  <Search size={16} className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search materials by title..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="control-input"
                  />
                </div>
                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  className="control-select"
                >
                  <option value="">All Assigned Subjects</option>
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.subjectName} ({s.subjectCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="table-responsive">
                <table className="mgmt-table">
                  <thead>
                    <tr>
                      <th>Document / Title</th>
                      <th>Subject & Code</th>
                      <th>File Size</th>
                      <th>Uploaded On</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr className="table-loading-row">
                        <td colSpan="5">Loading your study materials...</td>
                      </tr>
                    ) : materials.length === 0 ? (
                      <tr>
                        <td colSpan="5">
                          <div className="table-empty-state">
                            <FileText size={40} strokeWidth={1.5} />
                            <h4>No materials uploaded</h4>
                            <p>
                              {searchTerm || subjectFilter
                                ? 'No study materials match your search filters.'
                                : 'Upload syllabus guides, presentations, lecture notes, or reference documents for your students.'}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      materials.map((item) => {
                        const fileExt = item.originalName.split('.').pop()?.toUpperCase() || 'FILE';
                        const isDownloading = downloadingId === item._id;
                        return (
                          <tr key={item._id}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                                <div style={{
                                  width: '36px',
                                  height: '36px',
                                  borderRadius: '8px',
                                  backgroundColor: 'var(--primary-50)',
                                  color: 'var(--primary-700)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 700,
                                  fontSize: '0.72rem',
                                  flexShrink: 0
                                }}>
                                  {fileExt}
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', maxWidth: '340px' }}>
                                  <strong style={{ color: 'var(--color-text)', fontSize: '0.92rem' }}>
                                    {item.title}
                                  </strong>
                                  <span style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', lineHeight: 1.3 }}>
                                    {item.description || item.originalName}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>
                                  {item.subject?.subjectName || 'Subject'}
                                </span>
                                <span style={{
                                  fontFamily: 'monospace',
                                  color: 'var(--primary-700)',
                                  fontWeight: 600,
                                  fontSize: '0.8rem'
                                }}>
                                  {item.subject?.subjectCode || ''}
                                </span>
                              </div>
                            </td>
                            <td>
                              <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                                {formatBytes(item.fileSize)}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                                <Calendar size={14} />
                                <span>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—'}</span>
                              </div>
                            </td>
                            <td>
                              <div className="actions-cell">
                                <button
                                  type="button"
                                  className="btn-icon"
                                  title="Secure Authenticated Download"
                                  onClick={() => handleDownload(item)}
                                  disabled={isDownloading}
                                >
                                  <Download size={15} style={isDownloading ? { opacity: 0.5 } : {}} />
                                </button>
                                <button
                                  type="button"
                                  className="btn-icon"
                                  title="Edit title or description"
                                  onClick={() => handleOpenEdit(item)}
                                >
                                  <Edit2 size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="btn-icon danger"
                                  title="Delete material"
                                  onClick={() => setConfirmData({ isOpen: true, item })}
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mgmt-pagination">
                <span>Total Uploaded Materials: {materials.length}</span>
              </div>
            </div>
          </div>

          {/* Upload / Edit Modal */}
          {showUploadModal && (
            <div className="modal-backdrop">
              <div className="modal-card">
                <div className="modal-header">
                  <h3>{editItem ? 'Edit Material Details' : 'Upload Course Material'}</h3>
                  <button type="button" className="modal-close-btn" onClick={() => setShowUploadModal(false)}>
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleFormSubmit}>
                  <div className="modal-body">
                    {modalError && (
                      <div className="error-banner">
                        <AlertCircle size={16} />
                        <span>{modalError}</span>
                      </div>
                    )}

                    <div className="form-field">
                      <label>Material Title *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Lecture 4: Binary Trees & Heaps"
                        required
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                      />
                    </div>

                    {!editItem && (
                      <div className="form-field">
                        <label>Assigned Course / Subject *</label>
                        <select
                          className="form-input"
                          required
                          value={formSubjectId}
                          onChange={(e) => setFormSubjectId(e.target.value)}
                        >
                          <option value="">Select an assigned subject...</option>
                          {subjects.map((s) => (
                            <option key={s._id} value={s._id}>
                              {s.subjectName} ({s.subjectCode})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {!editItem && (
                      <div className="form-field">
                        <label>File Document (Max 25MB) *</label>
                        <input
                          type="file"
                          className="form-input"
                          required
                          onChange={(e) => setFormFile(e.target.files[0] || null)}
                          accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.zip,.png,.jpg,.jpeg"
                        />
                        <small style={{ color: 'var(--color-text-subtle)', fontSize: '0.76rem', marginTop: '3px' }}>
                          Supported: PDF, Word (.doc, .docx), PowerPoint (.ppt, .pptx), Text, ZIP, Images
                        </small>
                      </div>
                    )}

                    <div className="form-field">
                      <label>Brief Description or Topic Notes</label>
                      <textarea
                        className="form-input"
                        rows="3"
                        placeholder="Optional chapter breakdown or learning objectives..."
                        value={formDescription}
                        onChange={(e) => setFormDescription(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setShowUploadModal(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary" disabled={uploading}>
                      {uploading ? 'Processing...' : editItem ? 'Save Changes' : 'Upload File'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <ConfirmDialog
            isOpen={confirmData.isOpen}
            danger={true}
            confirmText="Delete Material"
            title="Delete Study Material"
            message={`Are you sure you want to permanently delete "${confirmData.item?.title}"? The uploaded file will be removed from storage.`}
            onConfirm={handleConfirmDelete}
            onCancel={() => setConfirmData({ isOpen: false, item: null })}
          />
        </main>
      </div>
    </div>
  );
};

export default StudyMaterials;
