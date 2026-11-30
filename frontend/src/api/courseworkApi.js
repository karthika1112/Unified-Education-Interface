import axiosInstance from './axiosInstance.js';

// ─── Teacher Coursework APIs ────────────────────────────────────────────────

export const getTeacherCoursework = async (params) => {
  const res = await axiosInstance.get('/teacher/coursework', { params });
  return res.data;
};

export const createTeacherCoursework = async (data) => {
  const res = await axiosInstance.post('/teacher/coursework', data);
  return res.data;
};

export const updateTeacherCoursework = async (id, data) => {
  const res = await axiosInstance.patch(`/teacher/coursework/${id}`, data);
  return res.data;
};

export const deleteTeacherCoursework = async (id) => {
  const res = await axiosInstance.delete(`/teacher/coursework/${id}`);
  return res.data;
};

export const getCourseworkSubmissions = async (assignmentId) => {
  const res = await axiosInstance.get(`/teacher/coursework/${assignmentId}/submissions`);
  return res.data;
};

export const gradeCourseworkSubmission = async (assignmentId, submissionId, data) => {
  const res = await axiosInstance.patch(
    `/teacher/coursework/${assignmentId}/submissions/${submissionId}/grade`,
    data
  );
  return res.data;
};

// ─── Student Assignment APIs ────────────────────────────────────────────────

export const getStudentDashboard = async () => {
  const res = await axiosInstance.get('/student/dashboard');
  return res.data;
};

export const getStudentEnrolledSubjects = async () => {
  const res = await axiosInstance.get('/student/my-subjects');
  return res.data;
};

export const getStudentMaterials = async (params) => {
  const res = await axiosInstance.get('/student/materials', { params });
  return res.data;
};

export const getStudentAssignments = async (params) => {
  const res = await axiosInstance.get('/student/assignments', { params });
  return res.data;
};

export const getStudentAssignmentDetail = async (id) => {
  const res = await axiosInstance.get(`/student/assignments/${id}`);
  return res.data;
};

export const submitStudentCoursework = async (assignmentId, data) => {
  const res = await axiosInstance.post(`/student/assignments/${assignmentId}/submit`, data);
  return res.data;
};

export const updateStudentSubmission = async (assignmentId, data) => {
  const res = await axiosInstance.patch(`/student/assignments/${assignmentId}/submit`, data);
  return res.data;
};

export const getStudentSubmission = async (id) => {
  const res = await axiosInstance.get(`/student/submissions/${id}`);
  return res.data;
};
