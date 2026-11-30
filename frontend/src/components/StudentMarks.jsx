import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import StudentSidebar from './StudentSidebar.jsx';
import { getStudentEnrolledSubjects } from '../api/courseworkApi.js';
import { getStudentMarks } from '../api/marksApi.js';
import {
  Award,
  AlertCircle,
  Calendar,
  BookOpen,
  BarChart3,
  ClipboardList,
} from 'lucide-react';
import './UserManagement.css';
import './StatCards.css';

const ASSESSMENT_TYPES = ['Internal', 'Model Exam', 'Semester Exam', 'Quiz'];

const StudentMarks = () => {
  const [subjects, setSubjects] = useState([]);
  const [overallSummary, setOverallSummary] = useState({
    totalAssessments: 0,
    totalMarksObtained: 0,
    totalMaxMarks: 0,
    overallPercentage: 0,
  });
  const [subjectSummaries, setSubjectSummaries] = useState([]);
  const [typeSummaries, setTypeSummaries] = useState([]);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [subjectFilter, setSubjectFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const fetchSubjects = useCallback(async () => {
    try {
      const data = await getStudentEnrolledSubjects();
      setSubjects(data.subjects || []);
    } catch {
      // non-fatal
    }
  }, []);

  const fetchMarks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (subjectFilter) params.subjectId = subjectFilter;
      if (typeFilter) params.assessmentType = typeFilter;
      const data = await getStudentMarks(params);
      setOverallSummary(
        data.overallSummary || {
          totalAssessments: 0,
          totalMarksObtained: 0,
          totalMaxMarks: 0,
          overallPercentage: 0,
        }
      );
      setSubjectSummaries(data.subjectSummaries || []);
      setTypeSummaries(data.typeSummaries || []);
      setMarks(data.marks || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load marks and performance');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, typeFilter]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  useEffect(() => {
    fetchMarks();
  }, [fetchMarks]);

  const formatUtcDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };

  return (
    <div className="admin-dashboard-layout">
      <StudentSidebar />
      <div className="admin-main">
        <Header title="Marks & Performance" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Academic Marks & Performance</h2>
                <p>View your assessment marks, subject-wise averages, and instructor remarks</p>
              </div>
            </div>

            {error && (
              <div className="error-banner"><AlertCircle size={16} /><span>{error}</span></div>
            )}

            {/* Overall Performance Summary Cards */}
            <div className="stat-cards-grid" style={{ marginBottom: 0 }}>
              <div className="stat-card-modern">
                <div className="stat-card-modern__header">
                  <div className="stat-card-modern__icon-wrapper purple"><Award size={22} /></div>
                </div>
                <div className="stat-card-modern__body">
                  <span className="stat-card-modern__value">{overallSummary.overallPercentage}%</span>
                  <span className="stat-card-modern__label">Calculated Overall %</span>
                </div>
              </div>
              <div className="stat-card-modern">
                <div className="stat-card-modern__header">
                  <div className="stat-card-modern__icon-wrapper blue"><ClipboardList size={22} /></div>
                </div>
                <div className="stat-card-modern__body">
                  <span className="stat-card-modern__value">{overallSummary.totalAssessments}</span>
                  <span className="stat-card-modern__label">Evaluated Assessments</span>
                </div>
              </div>
              <div className="stat-card-modern">
                <div className="stat-card-modern__header">
                  <div className="stat-card-modern__icon-wrapper emerald"><BookOpen size={22} /></div>
                </div>
                <div className="stat-card-modern__body">
                  <span className="stat-card-modern__value" style={{ fontSize: '1.65rem' }}>
                    {overallSummary.totalMarksObtained} / {overallSummary.totalMaxMarks}
                  </span>
                  <span className="stat-card-modern__label">Actual Marks Obtained / Max</span>
                </div>
              </div>
            </div>

            {/* Subject-wise & Assessment-Type Summaries */}
            {(subjectSummaries.length > 0 || typeSummaries.length > 0) && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.25rem' }}>
                {subjectSummaries.length > 0 && (
                  <div className="mgmt-card">
                    <div className="mgmt-controls" style={{ justifyContent: 'flex-start' }}>
                      <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--color-text)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <BarChart3 size={16} /> Subject-Wise Performance
                      </h3>
                    </div>
                    <div className="table-responsive">
                      <table className="mgmt-table">
                        <thead>
                          <tr>
                            <th>Subject</th>
                            <th>Count</th>
                            <th>Actual Marks</th>
                            <th>Calculated Avg %</th>
                          </tr>
                        </thead>
                        <tbody>
                          {subjectSummaries.map((s) => (
                            <tr key={s.subject._id}>
                              <td>
                                <strong>{s.subject.subjectName}</strong>{' '}
                                <span style={{ fontFamily: 'monospace', color: 'var(--primary-700)', fontSize: '0.78rem' }}>
                                  ({s.subject.subjectCode})
                                </span>
                              </td>
                              <td>{s.assessmentCount}</td>
                              <td>{s.totalMarksObtained} / {s.totalMaxMarks}</td>
                              <td><strong>{s.averagePercentage}%</strong></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {typeSummaries.length > 0 && (
                  <div className="mgmt-card">
                    <div className="mgmt-controls" style={{ justifyContent: 'flex-start' }}>
                      <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--color-text)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Award size={16} /> Performance by Assessment Type
                      </h3>
                    </div>
                    <div className="table-responsive">
                      <table className="mgmt-table">
                        <thead>
                          <tr>
                            <th>Type</th>
                            <th>Count</th>
                            <th>Actual Marks</th>
                            <th>Calculated Avg %</th>
                          </tr>
                        </thead>
                        <tbody>
                          {typeSummaries.map((t) => (
                            <tr key={t.assessmentType}>
                              <td><span className="role-badge student">{t.assessmentType}</span></td>
                              <td>{t.assessmentCount}</td>
                              <td>{t.totalMarksObtained} / {t.totalMaxMarks}</td>
                              <td><strong>{t.averagePercentage}%</strong></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Individual Assessment Results Table */}
            <div className="mgmt-card">
              <div className="mgmt-controls">
                <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className="control-select">
                  <option value="">All Enrolled Subjects</option>
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>{s.subjectName} ({s.subjectCode})</option>
                  ))}
                </select>
                <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="control-select">
                  <option value="">All Assessment Types</option>
                  {ASSESSMENT_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                {(subjectFilter || typeFilter) && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setSubjectFilter('');
                      setTypeFilter('');
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              <div className="table-responsive">
                <table className="mgmt-table">
                  <thead>
                    <tr>
                      <th>Assessment</th>
                      <th>Subject</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Marks Obtained</th>
                      <th>Calculated %</th>
                      <th>Teacher Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr className="table-loading-row"><td colSpan="7">Loading your marks...</td></tr>
                    ) : marks.length === 0 ? (
                      <tr>
                        <td colSpan="7">
                          <div className="table-empty-state">
                            <Award size={40} strokeWidth={1.5} />
                            <h4>No marks available</h4>
                            <p>
                              {subjectFilter || typeFilter
                                ? 'No marks match your selected filters.'
                                : 'Your assessment marks will appear here once your teachers publish them.'}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      marks.map((m) => (
                        <tr key={m._id}>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <strong style={{ color: 'var(--color-text)', fontSize: '0.92rem' }}>
                                {m.assessment?.title}
                              </strong>
                              <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                                {m.assessment?.teacher?.fullName || 'Teacher'}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <span style={{ fontWeight: 600 }}>{m.assessment?.subject?.subjectName}</span>
                              <span style={{ fontFamily: 'monospace', color: 'var(--primary-700)', fontSize: '0.78rem', fontWeight: 600 }}>
                                {m.assessment?.subject?.subjectCode}
                              </span>
                            </div>
                          </td>
                          <td><span className="role-badge student">{m.assessment?.assessmentType}</span></td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem' }}>
                              <Calendar size={14} />
                              <span>{formatUtcDate(m.assessment?.assessmentDate)}</span>
                            </div>
                          </td>
                          <td style={{ fontWeight: 700, color: 'var(--color-text)' }}>
                            {m.marksObtained} / {m.assessment?.maxMarks}
                          </td>
                          <td style={{ fontWeight: 600, color: 'var(--primary-700)' }}>{m.percentage}%</td>
                          <td style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', maxWidth: '260px' }}>
                            {m.remarks || '—'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mgmt-pagination">
                <span>Total Evaluated Assessments: {marks.length}</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentMarks;
