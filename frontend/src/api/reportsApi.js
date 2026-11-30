import axiosInstance from './axiosInstance.js';

export const getOverviewReport = async () => {
  const res = await axiosInstance.get('/admin/reports/overview');
  return res.data;
};

export const getAttendanceReport = async (params) => {
  const res = await axiosInstance.get('/admin/reports/attendance', { params });
  return res.data;
};

export const getPerformanceReport = async (params) => {
  const res = await axiosInstance.get('/admin/reports/performance', { params });
  return res.data;
};

export const getAssignmentsReport = async (params) => {
  const res = await axiosInstance.get('/admin/reports/assignments', { params });
  return res.data;
};

export const getTeachersReport = async (params) => {
  const res = await axiosInstance.get('/admin/reports/teachers', { params });
  return res.data;
};
