import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import TeacherSidebar from './TeacherSidebar.jsx';
import { getTeacherMySubjects } from '../api/adminApi.js';
import { BookOpen, Search, Layers, Calendar, AlertCircle } from 'lucide-react';
import './UserManagement.css';

const MySubjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTeacherMySubjects();
      setSubjects(data.subjects || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load assigned subjects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  const filteredSubjects = subjects.filter((s) => {
    const q = searchTerm.toLowerCase();
    const name = s.subjectName?.toLowerCase() || '';
    const code = s.subjectCode?.toLowerCase() || '';
    const dept = s.department?.departmentName?.toLowerCase() || '';
    return name.includes(q) || code.includes(q) || dept.includes(q);
  });

  return (
    <div className="admin-dashboard-layout">
      <TeacherSidebar />
      <div className="admin-main">
        <Header title="My Assigned Subjects" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>My Assigned Subjects</h2>
                <p>Curriculum subjects and courses assigned to you by university administration</p>
              </div>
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
                    placeholder="Search your subjects by course name or code..."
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
                      <th>Subject Name</th>
                      <th>Course Code</th>
                      <th>Department</th>
                      <th>Description</th>
                      <th>Assigned Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr className="table-loading-row">
                        <td colSpan="5">Loading your assigned subjects...</td>
                      </tr>
                    ) : filteredSubjects.length === 0 ? (
                      <tr>
                        <td colSpan="5">
                          <div className="table-empty-state">
                            <BookOpen size={40} strokeWidth={1.5} />
                            <h4>No subjects assigned</h4>
                            <p>
                              {searchTerm
                                ? 'No assigned subjects match your search keyword.'
                                : 'You are not currently assigned to any subjects. Please contact the administrator.'}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredSubjects.map((sub) => (
                        <tr key={sub._id}>
                          <td>
                            <strong style={{ color: 'var(--color-text)', fontSize: '0.95rem' }}>
                              {sub.subjectName}
                            </strong>
                          </td>
                          <td>
                            <span style={{
                              fontFamily: 'monospace',
                              backgroundColor: 'var(--primary-50)',
                              color: 'var(--primary-700)',
                              padding: '0.2rem 0.5rem',
                              borderRadius: '4px',
                              fontWeight: 600,
                              fontSize: '0.85rem'
                            }}>
                              {sub.subjectCode}
                            </span>
                          </td>
                          <td>
                            <span className="role-badge teacher" style={{ fontWeight: 500 }}>
                              {sub.department?.departmentName || '—'}
                            </span>
                          </td>
                          <td style={{ color: 'var(--color-text-muted)', maxWidth: '320px', lineHeight: 1.4 }}>
                            {sub.description || 'No description provided'}
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                              <Calendar size={14} />
                              <span>{sub.assignedAt ? new Date(sub.assignedAt).toLocaleDateString() : '—'}</span>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mgmt-pagination">
                <span>Total Assigned Subjects: {filteredSubjects.length}</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default MySubjects;
