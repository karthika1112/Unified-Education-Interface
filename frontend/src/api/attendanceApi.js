import axiosInstance from './axiosInstance.js';

// ─── Teacher Attendance APIs ────────────────────────────────────────────────

export const createAttendanceSession = async (data) => {
  const res = await axiosInstance.post('/teacher/attendance/sessions', data);
  return res.data;
};

export const getTeacherAttendanceSessions = async (params) => {
  const res = await axiosInstance.get('/teacher/attendance/sessions', { params });
  return res.data;
};

export const getSessionRegister = async (sessionId, params) => {
  const res = await axiosInstance.get(`/teacher/attendance/sessions/${sessionId}`, { params });
  return res.data;
};

export const saveAttendanceRecords = async (sessionId, records) => {
  const res = await axiosInstance.post(`/teacher/attendance/sessions/${sessionId}/records`, { records });
  return res.data;
};

export const updateAttendanceRecords = async (sessionId, records) => {
  const res = await axiosInstance.put(`/teacher/attendance/sessions/${sessionId}/records`, { records });
  return res.data;
};

export const getTeacherAttendanceSummary = async (params) => {
  const res = await axiosInstance.get('/teacher/attendance/summary', { params });
  return res.data;
};

// ─── Student Attendance APIs ────────────────────────────────────────────────

export const getStudentAttendance = async (params) => {
  const res = await axiosInstance.get('/student/attendance', { params });
  return res.data;
};
