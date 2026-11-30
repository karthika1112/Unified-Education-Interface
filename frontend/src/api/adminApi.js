import axiosInstance from './axiosInstance.js';

// Stats
export const getAdminStats = async () => {
  const res = await axiosInstance.get('/admin/stats');
  return res.data;
};

// Users
export const getUsers = async (params) => {
  const res = await axiosInstance.get('/users', { params });
  return res.data;
};

export const createUser = async (data) => {
  const res = await axiosInstance.post('/users', data);
  return res.data;
};

export const getUser = async (id) => {
  const res = await axiosInstance.get(`/users/${id}`);
  return res.data;
};

export const updateUser = async (id, data) => {
  const res = await axiosInstance.patch(`/users/${id}`, data);
  return res.data;
};

export const setUserStatus = async (id, isActive) => {
  const res = await axiosInstance.patch(`/users/${id}/status`, { isActive });
  return res.data;
};

// Departments
export const getDepartments = async (params) => {
  const res = await axiosInstance.get('/departments', { params });
  return res.data;
};

export const createDepartment = async (data) => {
  const res = await axiosInstance.post('/departments', data);
  return res.data;
};

export const updateDepartment = async (id, data) => {
  const res = await axiosInstance.patch(`/departments/${id}`, data);
  return res.data;
};

export const setDepartmentStatus = async (id, isActive) => {
  const res = await axiosInstance.patch(`/departments/${id}/activate`, { isActive });
  return res.data;
};

// Subjects
export const getSubjects = async (params) => {
  const res = await axiosInstance.get('/subjects', { params });
  return res.data;
};

export const createSubject = async (data) => {
  const res = await axiosInstance.post('/subjects', data);
  return res.data;
};

export const updateSubject = async (id, data) => {
  const res = await axiosInstance.patch(`/subjects/${id}`, data);
  return res.data;
};

export const setSubjectStatus = async (id, isActive) => {
  const res = await axiosInstance.patch(`/subjects/${id}/activate`, { isActive });
  return res.data;
};

// Teacher-Subject Assignments (Admin)
export const getAssignments = async (params) => {
  const res = await axiosInstance.get('/admin/assignments', { params });
  return res.data;
};

export const getAssignmentOptions = async () => {
  const res = await axiosInstance.get('/admin/assignments/options');
  return res.data;
};

export const assignTeacherSubject = async (data) => {
  const res = await axiosInstance.post('/admin/assignments', data);
  return res.data;
};

export const removeAssignment = async (id) => {
  const res = await axiosInstance.delete(`/admin/assignments/${id}`);
  return res.data;
};

// Student-Subject Enrollments (Admin)
export const getEnrollments = async (params) => {
  const res = await axiosInstance.get('/admin/enrollments', { params });
  return res.data;
};

export const getEnrollmentById = async (id) => {
  const res = await axiosInstance.get(`/admin/enrollments/${id}`);
  return res.data;
};

export const getEnrollmentOptions = async () => {
  const res = await axiosInstance.get('/admin/enrollments/options');
  return res.data;
};

export const enrollStudent = async (data) => {
  const res = await axiosInstance.post('/admin/enrollments', data);
  return res.data;
};

export const removeEnrollment = async (id) => {
  const res = await axiosInstance.delete(`/admin/enrollments/${id}`);
  return res.data;
};

// Teacher My Subjects (Teacher)
export const getTeacherMySubjects = async () => {
  const res = await axiosInstance.get('/teacher/subjects');
  return res.data;
};

// Teacher Study Materials (Teacher)
export const getTeacherMaterials = async (params) => {
  const res = await axiosInstance.get('/teacher/materials', { params });
  return res.data;
};

export const uploadTeacherMaterial = async (formData) => {
  const res = await axiosInstance.post('/teacher/materials', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

export const updateTeacherMaterial = async (id, data) => {
  const res = await axiosInstance.patch(`/teacher/materials/${id}`, data);
  return res.data;
};

export const deleteTeacherMaterial = async (id) => {
  const res = await axiosInstance.delete(`/teacher/materials/${id}`);
  return res.data;
};

// Secure authenticated material download
export const downloadMaterialFile = async (id, filename) => {
  const res = await axiosInstance.get(`/materials/${id}/download`, {
    responseType: 'blob',
  });
  const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = blobUrl;
  link.setAttribute('download', filename || 'download');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
};

// Announcements
export const getAnnouncements = async (params) => {
  const res = await axiosInstance.get('/announcements', { params });
  return res.data;
};

export const createAnnouncement = async (data) => {
  const res = await axiosInstance.post('/announcements', data);
  return res.data;
};

export const updateAnnouncement = async (id, data) => {
  const res = await axiosInstance.patch(`/announcements/${id}`, data);
  return res.data;
};

export const setAnnouncementStatus = async (id, isActive) => {
  const res = await axiosInstance.patch(`/announcements/${id}/status`, { isActive });
  return res.data;
};

// Profile
export const getProfile = async () => {
  const res = await axiosInstance.get('/users/profile');
  return res.data;
};

export const updateProfile = async (data) => {
  const res = await axiosInstance.patch('/users/profile', data);
  return res.data;
};

export const changePassword = async (data) => {
  const res = await axiosInstance.patch('/users/profile/password', data);
  return res.data;
};
