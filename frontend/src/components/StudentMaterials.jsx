import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import StudentSidebar from './StudentSidebar.jsx';
import { downloadMaterialFile } from '../api/adminApi.js';
import { getStudentMaterials, getStudentEnrolledSubjects } from '../api/courseworkApi.js';
import {
  Search,
  FileText,
  Download,
  AlertCircle,
  Calendar,
  CheckCircle2,
  FolderOpen,
} from 'lucide-react';
import './UserManagement.css';

const StudentMaterials = () => {
  const [materials, setMaterials] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');

  const fetchSubjects = useCallback(async () => {
    try {
      const data = await getStudentEnrolledSubjects();
      setSubjects(data.subjects || []);
    } catch {
      // non-fatal
    }
  }, []);

  const fetchMaterials = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (subjectFilter) params.subjectId = subjectFilter;
      if (searchTerm) params.search = searchTerm;
      const data = await getStudentMaterials(params);
      setMaterials(data.materials || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load study materials');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, searchTerm]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const handleDownload = async (item) => {
    setError(null);
    try {
      setDownloadingId(item._id);
      await downloadMaterialFile(item._id, item.originalName);
      setSuccessMsg(`Downloaded "${item.originalName}" successfully.`);
      setTimeout(() => setSuccessMsg(''), 3500);
    } catch (err) {
      setError(err.response?.data?.message || 'Download failed: Unauthorized or file unavailable.');
    } finally {
      setDownloadingId(null);
    }
  };

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  return (
    <div className="admin-dashboard-layout">
      <StudentSidebar />
      <div className="admin-main">
        <Header title="Study Materials" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Course Study Materials</h2>
                <p>Access lecture notes, presentations, and resources uploaded for your enrolled subjects</p>
              </div>
            </div>

            {successMsg && (
              <div
                style={{
                  padding: '0.85rem 1.25rem',
                  backgroundColor: 'var(--color-success-bg)',
                  color: 'var(--color-success-text)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid #a7f3d0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.88rem',
                }}
              >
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
              <div
                style={{
                  padding: '1.25rem 1.5rem',
                  backgroundColor: 'var(--color-warning-bg)',
                  color: 'var(--color-warning-text)',
                  border: '1px solid #fde68a',
                  borderRadius: 'var(--radius-lg)',
                  fontSize: '0.88rem',
                  lineHeight: 1.5,
                }}
              >
                <strong>No Enrolled Subjects:</strong> You are not currently enrolled in any active subjects. Contact administration to enroll in courses.
              </div>
            )}

            <div className="mgmt-card">
              <div className="mgmt-controls">
                <div className="search-input-wrapper">
                  <Search size={16} className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search study materials by title..."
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
                  <option value="">All Enrolled Subjects</option>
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
                      <th>Instructor</th>
                      <th>File Size</th>
                      <th>Uploaded On</th>
                      <th>Download</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr className="table-loading-row">
                        <td colSpan="6">Loading study materials...</td>
                      </tr>
                    ) : materials.length === 0 ? (
                      <tr>
                        <td colSpan="6">
                          <div className="table-empty-state">
                            <FolderOpen size={40} strokeWidth={1.5} />
                            <h4>No study materials available</h4>
                            <p>
                              {searchTerm || subjectFilter
                                ? 'No study materials match your search or subject filter.'
                                : 'Your instructors have not uploaded any study materials for your enrolled subjects yet.'}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      materials.map((item) => {
                        const fileExt = item.originalName?.split('.').pop()?.toUpperCase() || 'FILE';
                        const isDownloading = downloadingId === item._id;
                        return (
                          <tr key={item._id}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                                <div
                                  style={{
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
                                    flexShrink: 0,
                                  }}
                                >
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
                                <span
                                  style={{
                                    fontFamily: 'monospace',
                                    color: 'var(--primary-700)',
                                    fontWeight: 600,
                                    fontSize: '0.8rem',
                                  }}
                                >
                                  {item.subject?.subjectCode || ''}
                                </span>
                              </div>
                            </td>
                            <td style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                              {item.uploadedBy?.fullName || 'Instructor'}
                            </td>
                            <td>
                              <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                                {formatBytes(item.fileSize)}
                              </span>
                            </td>
                            <td>
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.35rem',
                                  color: 'var(--color-text-muted)',
                                  fontSize: '0.82rem',
                                }}
                              >
                                <Calendar size={14} />
                                <span>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—'}</span>
                              </div>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn-secondary"
                                style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}
                                onClick={() => handleDownload(item)}
                                disabled={isDownloading}
                                title="Download study material"
                              >
                                <Download size={14} />
                                {isDownloading ? 'Downloading...' : 'Download'}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mgmt-pagination">
                <span>Total Available Materials: {materials.length}</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentMaterials;
