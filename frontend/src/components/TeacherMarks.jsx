import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header.jsx';
import TeacherSidebar from './TeacherSidebar.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { getTeacherMySubjects } from '../api/adminApi.js';
import {
  createTeacherAssessment,
  getTeacherAssessments,
  getAssessmentRegister,
  updateTeacherAssessment,
  setAssessmentStatus,
  saveAssessmentMarks,
  updateAssessmentMarks,
  getTeacherPerformanceSummary,
} from '../api/marksApi.js';
import {
  Award,
  Plus,
  Search,
  Edit2,
  AlertCircle,
  CheckCircle2,
  X,
  Calendar,
  BarChart3,
  ClipboardList,
  Save,
  ArrowLeft,
  Power,
  Users,
} from 'lucide-react';
import './UserManagement.css';
import './StatCards.css';

const ASSESSMENT_TYPES = ['Internal', 'Model Exam', 'Semester Exam', 'Quiz'];

const TeacherMarks = () => {
  const [activeTab, setActiveTab] = useState('assessments'); // 'assessments' | 'summary'
  const [subjects, setSubjects] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Create / Edit Assessment Modal
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formSubjectId, setFormSubjectId] = useState('');
  const [formType, setFormType] = useState('Internal');
  const [formDate, setFormDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [formMaxMarks, setFormMaxMarks] = useState('100');
  const [formWeightage, setFormWeightage] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Deactivate / Activate Confirm
  const [confirmData, setConfirmData] = useState({ isOpen: false, item: null });

  // Mark Entry Register View
  const [activeAssessment, setActiveAssessment] = useState(null);
  const [roster, setRoster] = useState([]);
  const [hasExistingMarks, setHasExistingMarks] = useState(false);
  const [registerSummary, setRegisterSummary] = useState(null);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [savingMarks, setSavingMarks] = useState(false);
  const [marksDraft, setMarksDraft] = useState({}); // { [studentId]: { marksObtained, remarks } }

  // Class Summary View
  const [summaryData, setSummaryData] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const fetchSubjects = useCallback(async () => {
    try {
      const data = await getTeacherMySubjects();
      setSubjects(data.subjects || []);
    } catch {
      // non-fatal
    }
  }, []);

  const fetchAssessments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (subjectFilter) params.subjectId = subjectFilter;
      if (typeFilter) params.assessmentType = typeFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (statusFilter) params.status = statusFilter;
      if (searchTerm) params.search = searchTerm;
      const data = await getTeacherAssessments(params);
      setAssessments(data.assessments || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load assessments');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, typeFilter, startDate, endDate, statusFilter, searchTerm]);

  const fetchSummary = useCallback(async () => {
    setSummaryLoading(true);
    setError(null);
    try {
      const params = {};
      if (subjectFilter) params.subjectId = subjectFilter;
      if (typeFilter) params.assessmentType = typeFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const data = await getTeacherPerformanceSummary(params);
      setSummaryData(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load performance summary');
    } finally {
      setSummaryLoading(false);
    }
  }, [subjectFilter, typeFilter, startDate, endDate]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  useEffect(() => {
    if (activeTab === 'assessments') {
      fetchAssessments();
    } else {
      fetchSummary();
    }
  }, [activeTab, fetchAssessments, fetchSummary]);

  const openMarkEntry = async (assessmentObj) => {
    setActiveAssessment(assessmentObj);
    setRegisterLoading(true);
    setError(null);
    setStudentSearch('');
    try {
      const data = await getAssessmentRegister(assessmentObj._id);
      setActiveAssessment(data.assessment);
      setRoster(data.roster || []);
      setHasExistingMarks(!!data.hasExistingMarks);
      setRegisterSummary(data.summary || null);
      const draft = {};
      (data.roster || []).forEach((item) => {
        draft[item.student._id] = {
          marksObtained: item.marksObtained != null ? String(item.marksObtained) : '',
          remarks: item.remarks || '',
        };
      });
      setMarksDraft(draft);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load assessment register');
      setActiveAssessment(null);
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditItem(null);
    setFormTitle('');
    setFormSubjectId(subjects[0]?._id || '');
    setFormType('Internal');
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormMaxMarks('100');
    setFormWeightage('');
    setFormDescription('');
    setModalError('');
    setShowModal(true);
  };

  const handleOpenEdit = (item) => {
    setEditItem(item);
    setFormTitle(item.title);
    setFormSubjectId(item.subject?._id || '');
    setFormType(item.assessmentType || 'Internal');
    setFormDate(item.assessmentDate ? new Date(item.assessmentDate).toISOString().slice(0, 10) : '');
    setFormMaxMarks(String(item.maxMarks));
    setFormWeightage(item.weightage != null ? String(item.weightage) : '');
    setFormDescription(item.description || '');
    setModalError('');
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    if (!formTitle.trim()) { setModalError('Assessment title is required'); return; }
    if (!formDate) { setModalError('Assessment date is required'); return; }
    const maxM = Number(formMaxMarks);
    if (isNaN(maxM) || maxM < 1 || maxM > 1000) { setModalError('Maximum marks must be between 1 and 1000'); return; }

    try {
      setSubmitting(true);
      const payload = {
        title: formTitle.trim(),
        assessmentType: formType,
        assessmentDate: formDate,
        maxMarks: maxM,
        weightage: formWeightage === '' ? null : Number(formWeightage),
        description: formDescription.trim(),
      };

      if (editItem) {
        await updateTeacherAssessment(editItem._id, payload);
        setSuccessMsg('Assessment updated successfully.');
      } else {
        if (!formSubjectId) { setModalError('Please select a subject'); setSubmitting(false); return; }
        await createTeacherAssessment({ ...payload, subjectId: formSubjectId });
        setSuccessMsg('Assessment created successfully.');
      }
      setShowModal(false);
      setTimeout(() => setSuccessMsg(''), 4000);
      fetchAssessments();
    } catch (err) {
      setModalError(err.response?.data?.message || err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!confirmData.item?._id) return;
    try {
      const nextActive = !confirmData.item.isActive;
      await setAssessmentStatus(confirmData.item._id, nextActive);
      setConfirmData({ isOpen: false, item: null });
      setSuccessMsg(`Assessment ${nextActive ? 'activated' : 'deactivated'} successfully.`);
      setTimeout(() => setSuccessMsg(''), 4000);
      fetchAssessments();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update status');
      setConfirmData({ isOpen: false, item: null });
    }
  };

  const handleMarkChange = (studentId, value) => {
    setMarksDraft((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { remarks: '' }),
        marksObtained: value,
      },
    }));
  };

  const handleRemarksChange = (studentId, value) => {
    setMarksDraft((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { marksObtained: '' }),
        remarks: value,
      },
    }));
  };

  const handleSaveMarks = async () => {
    if (!activeAssessment || roster.length === 0) return;
    setError(null);

    const entries = [];
    for (const item of roster) {
      const sid = item.student._id;
      const rawVal = marksDraft[sid]?.marksObtained;
      if (rawVal === '' || rawVal === undefined || rawVal === null) continue;
      const numVal = Number(rawVal);
      if (isNaN(numVal) || numVal < 0 || numVal > activeAssessment.maxMarks) {
        setError(`Invalid marks for ${item.student.fullName}: must be between 0 and ${activeAssessment.maxMarks}`);
        return;
      }
      entries.push({
        studentId: sid,
        marksObtained: numVal,
        remarks: marksDraft[sid]?.remarks || '',
      });
    }

    if (entries.length === 0) {
      setError('Please enter marks for at least one student before saving.');
      return;
    }

    try {
      setSavingMarks(true);
      if (hasExistingMarks) {
        await updateAssessmentMarks(activeAssessment._id, entries);
        setSuccessMsg('Student marks updated successfully.');
      } else {
        await saveAssessmentMarks(activeAssessment._id, entries);
        setHasExistingMarks(true);
        setSuccessMsg('Student marks saved successfully.');
      }
      setTimeout(() => setSuccessMsg(''), 4000);
      await openMarkEntry(activeAssessment);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save marks');
    } finally {
      setSavingMarks(false);
    }
  };

  const formatUtcDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };

  const filteredRoster = roster.filter((item) => {
    if (!studentSearch.trim()) return true;
    const q = studentSearch.trim().toLowerCase();
    return (
      item.student.fullName?.toLowerCase().includes(q) ||
      item.student.email?.toLowerCase().includes(q)
    );
  });

  // ── MARK ENTRY REGISTER VIEW ──────────────────────
  if (activeAssessment) {
    return (
      <div className="admin-dashboard-layout">
        <TeacherSidebar />
        <div className="admin-main">
          <Header title="Mark Entry & Assessment Results" />
          <main className="admin-content-area">
            <div className="mgmt-container">
              <div className="mgmt-header">
                <div className="mgmt-title-group">
                  <h2>{activeAssessment.title}</h2>
                  <p>
                    {activeAssessment.subject?.subjectName} ({activeAssessment.subject?.subjectCode})
                    &nbsp;·&nbsp;{activeAssessment.assessmentType}
                    &nbsp;·&nbsp;Date: {formatUtcDate(activeAssessment.assessmentDate)}
                    &nbsp;·&nbsp;Max Marks: {activeAssessment.maxMarks}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setActiveAssessment(null);
                      fetchAssessments();
                    }}
                  >
                    <ArrowLeft size={16} /> Back to Assessments
                  </button>
                  {activeAssessment.isActive && (
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={handleSaveMarks}
                      disabled={savingMarks || roster.length === 0}
                    >
                      <Save size={16} />
                      {savingMarks ? 'Saving...' : hasExistingMarks ? 'Update Marks' : 'Save Marks'}
                    </button>
                  )}
                </div>
              </div>

              {successMsg && (
                <div style={{ padding: '0.85rem 1.25rem', backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)', borderRadius: 'var(--radius-md)', border: '1px solid #a7f3d0', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                  <CheckCircle2 size={16} /> <span>{successMsg}</span>
                </div>
              )}

              {error && (
                <div className="error-banner"><AlertCircle size={16} /><span>{error}</span></div>
              )}

              {registerSummary && (
                <div className="stat-cards-grid" style={{ marginBottom: 0 }}>
                  <div className="stat-card-modern">
                    <div className="stat-card-modern__body">
                      <span className="stat-card-modern__value">{registerSummary.markedCount} / {roster.length}</span>
                      <span className="stat-card-modern__label">Students Graded</span>
                    </div>
                  </div>
                  <div className="stat-card-modern">
                    <div className="stat-card-modern__body">
                      <span className="stat-card-modern__value">{registerSummary.averageMarks}</span>
                      <span className="stat-card-modern__label">Average Marks (out of {activeAssessment.maxMarks})</span>
                    </div>
                  </div>
                  <div className="stat-card-modern">
                    <div className="stat-card-modern__body">
                      <span className="stat-card-modern__value" style={{ color: 'var(--primary-600)' }}>{registerSummary.averagePercentage}%</span>
                      <span className="stat-card-modern__label">Class Average %</span>
                    </div>
                  </div>
                  <div className="stat-card-modern">
                    <div className="stat-card-modern__body">
                      <span className="stat-card-modern__value">{registerSummary.highestMarks} / {registerSummary.lowestMarks}</span>
                      <span className="stat-card-modern__label">Highest / Lowest</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="mgmt-card">
                <div className="mgmt-controls">
                  <div className="search-input-wrapper">
                    <Search size={16} className="search-icon" />
                    <input
                      type="text"
                      placeholder="Search enrolled student by name or email..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="control-input"
                    />
                  </div>
                  {!activeAssessment.isActive && (
                    <span className="status-badge inactive">Inactive Assessment (Read-Only)</span>
                  )}
                </div>

                <div className="table-responsive">
                  <table className="mgmt-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Marks Obtained (Max {activeAssessment.maxMarks})</th>
                        <th>Percentage</th>
                        <th>Remarks / Feedback</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registerLoading ? (
                        <tr className="table-loading-row"><td colSpan="4">Loading enrolled students...</td></tr>
                      ) : filteredRoster.length === 0 ? (
                        <tr>
                          <td colSpan="4">
                            <div className="table-empty-state">
                              <Users size={40} strokeWidth={1.5} />
                              <h4>No enrolled students found</h4>
                              <p>
                                {studentSearch
                                  ? 'No enrolled students match your search.'
                                  : 'No active students are enrolled in this subject.'}
                              </p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredRoster.map((item) => {
                          const sid = item.student._id;
                          const draftVal = marksDraft[sid]?.marksObtained ?? '';
                          const draftRemarks = marksDraft[sid]?.remarks ?? '';
                          const numeric = draftVal !== '' ? Number(draftVal) : null;
                          const pct =
                            numeric !== null && !isNaN(numeric) && activeAssessment.maxMarks > 0
                              ? `${((numeric / activeAssessment.maxMarks) * 100).toFixed(1)}%`
                              : '—';

                          return (
                            <tr key={sid}>
                              <td>
                                <div className="user-cell">
                                  <div className="user-cell__avatar">{item.student.fullName?.charAt(0)?.toUpperCase() || 'S'}</div>
                                  <div className="user-cell__details">
                                    <span className="user-cell__name">{item.student.fullName}</span>
                                    <span className="user-cell__email">{item.student.email}</span>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <input
                                  type="number"
                                  className="form-input"
                                  min="0"
                                  max={activeAssessment.maxMarks}
                                  step="0.5"
                                  disabled={!activeAssessment.isActive}
                                  placeholder={`0 - ${activeAssessment.maxMarks}`}
                                  value={draftVal}
                                  onChange={(e) => handleMarkChange(sid, e.target.value)}
                                  style={{ maxWidth: '140px', padding: '0.45rem 0.7rem' }}
                                />
                              </td>
                              <td style={{ fontWeight: 600, color: 'var(--primary-700)' }}>{pct}</td>
                              <td>
                                <input
                                  type="text"
                                  className="form-input"
                                  disabled={!activeAssessment.isActive}
                                  placeholder="Optional remark or feedback..."
                                  value={draftRemarks}
                                  onChange={(e) => handleRemarksChange(sid, e.target.value)}
                                  style={{ maxWidth: '300px', padding: '0.45rem 0.7rem' }}
                                />
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="mgmt-pagination">
                  <span>Showing {filteredRoster.length} of {roster.length} enrolled students</span>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ── MAIN ASSESSMENTS & SUMMARY VIEW ───────────────
  return (
    <div className="admin-dashboard-layout">
      <TeacherSidebar />
      <div className="admin-main">
        <Header title="Marks & Performance" />
        <main className="admin-content-area">
          <div className="mgmt-container">
            <div className="mgmt-header">
              <div className="mgmt-title-group">
                <h2>Assessments & Gradebook</h2>
                <p>Create exams and quizzes, enter student marks, and review class performance</p>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={activeTab === 'assessments' ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => setActiveTab('assessments')}
                >
                  <ClipboardList size={16} /> Assessments
                </button>
                <button
                  type="button"
                  className={activeTab === 'summary' ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => setActiveTab('summary')}
                >
                  <BarChart3 size={16} /> Class Performance
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleOpenCreate}
                  disabled={subjects.length === 0}
                  title={subjects.length === 0 ? 'You need assigned subjects to create assessments' : 'New Assessment'}
                >
                  <Plus size={16} /> New Assessment
                </button>
              </div>
            </div>

            {successMsg && (
              <div style={{ padding: '0.85rem 1.25rem', backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)', borderRadius: 'var(--radius-md)', border: '1px solid #a7f3d0', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <CheckCircle2 size={16} /> <span>{successMsg}</span>
              </div>
            )}

            {error && (
              <div className="error-banner"><AlertCircle size={16} /><span>{error}</span></div>
            )}

            {subjects.length === 0 && !loading && (
              <div style={{ padding: '1.25rem 1.5rem', backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning-text)', border: '1px solid #fde68a', borderRadius: 'var(--radius-lg)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                <strong>No Active Subject Assignments:</strong> You cannot create assessments until subjects are assigned to your profile.
              </div>
            )}

            <div className="mgmt-card">
              <div className="mgmt-controls">
                {activeTab === 'assessments' && (
                  <div className="search-input-wrapper">
                    <Search size={16} className="search-icon" />
                    <input
                      type="text"
                      placeholder="Search assessments by title..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="control-input"
                    />
                  </div>
                )}
                <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className="control-select">
                  <option value="">All Subjects</option>
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>{s.subjectName} ({s.subjectCode})</option>
                  ))}
                </select>
                <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="control-select">
                  <option value="">All Types</option>
                  {ASSESSMENT_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                {activeTab === 'assessments' && (
                  <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="control-select">
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                )}
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input type="date" className="control-select" value={startDate} onChange={(e) => setStartDate(e.target.value)} title="From Date" />
                  <span style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>to</span>
                  <input type="date" className="control-select" value={endDate} onChange={(e) => setEndDate(e.target.value)} title="To Date" />
                </div>
              </div>

              {activeTab === 'assessments' ? (
                <>
                  <div className="table-responsive">
                    <table className="mgmt-table">
                      <thead>
                        <tr>
                          <th>Assessment</th>
                          <th>Subject</th>
                          <th>Type</th>
                          <th>Date</th>
                          <th>Max Marks</th>
                          <th>Avg %</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loading ? (
                          <tr className="table-loading-row"><td colSpan="8">Loading assessments...</td></tr>
                        ) : assessments.length === 0 ? (
                          <tr>
                            <td colSpan="8">
                              <div className="table-empty-state">
                                <Award size={40} strokeWidth={1.5} />
                                <h4>No assessments found</h4>
                                <p>Create an assessment to begin entering student marks.</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          assessments.map((item) => (
                            <tr key={item._id}>
                              <td>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                  <strong style={{ color: 'var(--color-text)', fontSize: '0.92rem' }}>{item.title}</strong>
                                  <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                                    {item.markedCount || 0} graded
                                    {item.weightage != null ? ` · Weightage: ${item.weightage}%` : ''}
                                  </span>
                                </div>
                              </td>
                              <td>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                  <span style={{ fontWeight: 600 }}>{item.subject?.subjectName}</span>
                                  <span style={{ fontFamily: 'monospace', color: 'var(--primary-700)', fontSize: '0.78rem', fontWeight: 600 }}>
                                    {item.subject?.subjectCode}
                                  </span>
                                </div>
                              </td>
                              <td><span className="role-badge student">{item.assessmentType}</span></td>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem' }}>
                                  <Calendar size={14} />
                                  <span>{formatUtcDate(item.assessmentDate)}</span>
                                </div>
                              </td>
                              <td style={{ fontWeight: 600 }}>{item.maxMarks}</td>
                              <td style={{ fontWeight: 600, color: 'var(--primary-700)' }}>
                                {item.markedCount > 0 ? `${item.averagePercentage}%` : '—'}
                              </td>
                              <td>
                                <span className={`status-badge ${item.isActive ? 'active' : 'inactive'}`}>
                                  <span className="status-dot" />
                                  {item.isActive ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td>
                                <div className="actions-cell">
                                  <button
                                    type="button"
                                    className="btn-secondary"
                                    style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
                                    onClick={() => openMarkEntry(item)}
                                  >
                                    Enter Marks
                                  </button>
                                  <button type="button" className="btn-icon" title="Edit assessment" onClick={() => handleOpenEdit(item)}>
                                    <Edit2 size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className={`btn-icon ${item.isActive ? 'danger' : 'success'}`}
                                    title={item.isActive ? 'Deactivate assessment' : 'Activate assessment'}
                                    onClick={() => setConfirmData({ isOpen: true, item })}
                                  >
                                    <Power size={15} />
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
                    <span>Total Assessments: {assessments.length}</span>
                  </div>
                </>
              ) : (
                <div style={{ padding: '1.5rem' }}>
                  {summaryLoading ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--primary-600)' }}>Loading performance analytics...</div>
                  ) : !summaryData || summaryData.overall.totalAssessments === 0 ? (
                    <div className="table-empty-state">
                      <BarChart3 size={40} strokeWidth={1.5} />
                      <h4>No performance analytics available</h4>
                      <p>Create active assessments and enter student marks to view class summaries.</p>
                    </div>
                  ) : (
                    <>
                      <div className="stat-cards-grid">
                        <div className="stat-card-modern">
                          <div className="stat-card-modern__body">
                            <span className="stat-card-modern__value">{summaryData.overall.totalAssessments}</span>
                            <span className="stat-card-modern__label">Active Assessments</span>
                          </div>
                        </div>
                        <div className="stat-card-modern">
                          <div className="stat-card-modern__body">
                            <span className="stat-card-modern__value">{summaryData.overall.totalMarksEntries}</span>
                            <span className="stat-card-modern__label">Total Mark Entries</span>
                          </div>
                        </div>
                        <div className="stat-card-modern">
                          <div className="stat-card-modern__body">
                            <span className="stat-card-modern__value" style={{ fontSize: '1.6rem' }}>
                              {summaryData.overall.totalMarksObtained} / {summaryData.overall.totalMaxMarks}
                            </span>
                            <span className="stat-card-modern__label">Cumulative Marks</span>
                          </div>
                        </div>
                        <div className="stat-card-modern">
                          <div className="stat-card-modern__body">
                            <span className="stat-card-modern__value" style={{ color: 'var(--primary-600)' }}>
                              {summaryData.overall.overallPercentage}%
                            </span>
                            <span className="stat-card-modern__label">Overall Average %</span>
                          </div>
                        </div>
                      </div>

                      <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--color-text)' }}>
                        Subject-Wise Class Average
                      </h3>
                      <div className="table-responsive" style={{ marginBottom: '1.5rem' }}>
                        <table className="mgmt-table">
                          <thead>
                            <tr>
                              <th>Subject</th>
                              <th>Assessments</th>
                              <th>Mark Entries</th>
                              <th>Obtained / Max Marks</th>
                              <th>Calculated Average %</th>
                            </tr>
                          </thead>
                          <tbody>
                            {summaryData.subjectSummaries.map((s) => (
                              <tr key={s.subject._id}>
                                <td><strong>{s.subject.subjectName}</strong> ({s.subject.subjectCode})</td>
                                <td>{s.totalAssessments}</td>
                                <td>{s.totalEntries}</td>
                                <td>{s.totalMarksObtained} / {s.totalMaxMarks}</td>
                                <td><strong>{s.averagePercentage}%</strong></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--color-text)' }}>
                        Assessment-Type Breakdown
                      </h3>
                      <div className="table-responsive">
                        <table className="mgmt-table">
                          <thead>
                            <tr>
                              <th>Assessment Type</th>
                              <th>Assessments</th>
                              <th>Mark Entries</th>
                              <th>Obtained / Max Marks</th>
                              <th>Calculated Average %</th>
                            </tr>
                          </thead>
                          <tbody>
                            {summaryData.typeSummaries.map((t) => (
                              <tr key={t.assessmentType}>
                                <td><span className="role-badge student">{t.assessmentType}</span></td>
                                <td>{t.totalAssessments}</td>
                                <td>{t.totalEntries}</td>
                                <td>{t.totalMarksObtained} / {t.totalMaxMarks}</td>
                                <td><strong>{t.averagePercentage}%</strong></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Create / Edit Assessment Modal */}
          {showModal && (
            <div className="modal-backdrop">
              <div className="modal-card">
                <div className="modal-header">
                  <h3>{editItem ? 'Edit Assessment' : 'Create New Assessment'}</h3>
                  <button type="button" className="modal-close-btn" onClick={() => setShowModal(false)}><X size={18} /></button>
                </div>
                <form onSubmit={handleFormSubmit}>
                  <div className="modal-body">
                    {modalError && (
                      <div className="error-banner"><AlertCircle size={16} /><span>{modalError}</span></div>
                    )}

                    <div className="form-field">
                      <label>Assessment Title *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Internal Assessment 1"
                        required
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                      />
                    </div>

                    {!editItem && (
                      <div className="form-field">
                        <label>Assigned Subject *</label>
                        <select className="form-input" required value={formSubjectId} onChange={(e) => setFormSubjectId(e.target.value)}>
                          <option value="">Select a subject...</option>
                          {subjects.map((s) => (
                            <option key={s._id} value={s._id}>{s.subjectName} ({s.subjectCode})</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <div className="form-field" style={{ flex: 1 }}>
                        <label>Assessment Type *</label>
                        <select className="form-input" value={formType} onChange={(e) => setFormType(e.target.value)}>
                          {ASSESSMENT_TYPES.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-field" style={{ flex: 1 }}>
                        <label>Assessment Date *</label>
                        <input
                          type="date"
                          className="form-input"
                          required
                          value={formDate}
                          onChange={(e) => setFormDate(e.target.value)}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <div className="form-field" style={{ flex: 1 }}>
                        <label>Maximum Marks *</label>
                        <input
                          type="number"
                          className="form-input"
                          min="1"
                          max="1000"
                          required
                          value={formMaxMarks}
                          onChange={(e) => setFormMaxMarks(e.target.value)}
                        />
                      </div>
                      <div className="form-field" style={{ flex: 1 }}>
                        <label>Weightage % (Optional)</label>
                        <input
                          type="number"
                          className="form-input"
                          min="0"
                          max="100"
                          placeholder="e.g. 25"
                          value={formWeightage}
                          onChange={(e) => setFormWeightage(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <label>Description / Syllabus Notes</label>
                      <textarea
                        className="form-input"
                        rows="3"
                        placeholder="Optional exam topics or instructions..."
                        value={formDescription}
                        onChange={(e) => setFormDescription(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                    <button type="submit" className="btn-primary" disabled={submitting}>
                      {submitting ? 'Saving...' : editItem ? 'Save Changes' : 'Create Assessment'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <ConfirmDialog
            isOpen={confirmData.isOpen}
            danger={confirmData.item?.isActive}
            confirmText={confirmData.item?.isActive ? 'Deactivate' : 'Activate'}
            title={confirmData.item?.isActive ? 'Deactivate Assessment' : 'Activate Assessment'}
            message={
              confirmData.item?.isActive
                ? `Deactivate "${confirmData.item?.title}"? Existing marks are preserved, but new mark entries will be disabled.`
                : `Reactivate "${confirmData.item?.title}"?`
            }
            onConfirm={handleToggleStatus}
            onCancel={() => setConfirmData({ isOpen: false, item: null })}
          />
        </main>
      </div>
    </div>
  );
};

export default TeacherMarks;
