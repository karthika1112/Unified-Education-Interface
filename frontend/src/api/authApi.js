import axiosInstance from './axiosInstance.js';

export const loginRequest = async ({ email, password }) => {
  const response = await axiosInstance.post('/auth/login', { email, password });
  return response.data;
};

export const registerRequest = async ({ fullName, email, password, role }) => {
  const response = await axiosInstance.post('/auth/register', {
    fullName,
    email,
    password,
    role,
  });
  return response.data;
};

export const refreshTokenRequest = async () => {
  const response = await axiosInstance.post('/auth/refresh');
  return response.data;
};

export const logoutRequest = async () => {
  const response = await axiosInstance.post('/auth/logout');
  return response.data;
};

export const getMeRequest = async () => {
  const response = await axiosInstance.get('/auth/me');
  return response.data;
};
