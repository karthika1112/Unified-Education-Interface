import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import StudentSidebar from './StudentSidebar.jsx';
import { getAnnouncements } from '../api/adminApi.js';
import { Megaphone, Search, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import './UserManagement.css';

const PAGE_SIZE = 10;

const StudentAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Debounced search
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearch(searchTerm);
      setPage(1);
    }, 350);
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
      setError(err?.response?.data?.message || 'Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN', {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  };

  const audienceLabel = (a) => {
    if (a === 'students') return 'Students';
    if (a === 'teachers') return 'Teachers';
    return 'Everyone';
  };

  return (
    <div className="admin-layout">
      <StudentSidebar />
      <div className="admin-main">
        <Header title="Announcements" />
        <div className="admin-content">
          {/* Page header */}
          <div className="page-header">
            <div>
              <h2 className="page-title">Announcements</h2>
              <p className="page-subtitle">Stay updated with the latest notices from your institution.</p>
            </div>
          </div>

          {/* Search bar */}
          <div className="filter-bar" style={{ marginBottom: '1rem' }}>
            <div className="search-box">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Search announcements…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="error-banner" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#dc2626', marginBottom: '1rem' }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="loading-screen" style={{ minHeight: '30vh' }}>
              <p>Loading announcements…</p>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && announcements.length === 0 && (
            <div className="empty-state" style={{ textAlign: 'center', padding: '4rem 1rem', color: '#6b7280' }}>
              <Megaphone size={48} style={{ marginBottom: '1rem', opacity: 0.4 }} />
              <p style={{ fontWeight: 600 }}>No announcements yet.</p>
              <p style={{ fontSize: '0.875rem' }}>Check back later for updates from your institution.</p>
            </div>
          )}

          {/* Announcements list */}
          {!loading && announcements.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {announcements.map((ann) => (
                <div
                  key={ann._id}
                  className="card"
                  style={{
                    padding: '1.25rem 1.5rem',
                    borderLeft: '4px solid var(--primary-500)',
                    borderRadius: '0.5rem',
                    background: '#fff',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#1f2937' }}>
                      {ann.title}
                    </h3>
                    <span
                      className="badge"
                      style={{
                        background: ann.targetAudience === 'all' ? '#e0e7ff' : '#fef3c7',
                        color: ann.targetAudience === 'all' ? '#3730a3' : '#92400e',
                        padding: '0.2rem 0.6rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {audienceLabel(ann.targetAudience)}
                    </span>
                  </div>

                  <p style={{ margin: '0.75rem 0 0.5rem', color: '#374151', lineHeight: 1.6, fontSize: '0.95rem' }}>
                    {ann.content}
                  </p>

                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.75rem', fontSize: '0.8rem', color: '#9ca3af' }}>
                    <span>📅 {formatDate(ann.publishedAt || ann.createdAt)}</span>
                    {ann.createdBy?.fullName && (
                      <span>👤 {ann.createdBy.fullName}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
              <button
                className="btn btn-ghost"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft size={16} />
              </button>
              <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                Page {page} of {totalPages}
              </span>
              <button
                className="btn btn-ghost"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentAnnouncements;
