import axiosInstance from './axiosInstance.js';

// ─── Teacher Marks & Assessments APIs ───────────────────────────────────────

export const createTeacherAssessment = async (data) => {
  const res = await axiosInstance.post('/teacher/marks/assessments', data);
  return res.data;
};

export const getTeacherAssessments = async (params) => {
  const res = await axiosInstance.get('/teacher/marks/assessments', { params });
  return res.data;
};

export const getAssessmentRegister = async (id, params) => {
  const res = await axiosInstance.get(`/teacher/marks/assessments/${id}`, { params });
  return res.data;
};

export const updateTeacherAssessment = async (id, data) => {
  const res = await axiosInstance.patch(`/teacher/marks/assessments/${id}`, data);
  return res.data;
};

export const setAssessmentStatus = async (id, isActive) => {
  const res = await axiosInstance.patch(`/teacher/marks/assessments/${id}/status`, { isActive });
  return res.data;
};

export const saveAssessmentMarks = async (id, marks) => {
  const res = await axiosInstance.post(`/teacher/marks/assessments/${id}/marks`, { marks });
  return res.data;
};

export const updateAssessmentMarks = async (id, marks) => {
  const res = await axiosInstance.put(`/teacher/marks/assessments/${id}/marks`, { marks });
  return res.data;
};

export const getTeacherPerformanceSummary = async (params) => {
  const res = await axiosInstance.get('/teacher/marks/summary', { params });
  return res.data;
};

// ─── Student Marks & Performance APIs ───────────────────────────────────────

export const getStudentMarks = async (params) => {
  const res = await axiosInstance.get('/student/marks', { params });
  return res.data;
};
