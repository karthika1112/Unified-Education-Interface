import axios from 'axios';

let inMemoryAccessToken = null;

export const setAxiosAccessToken = (token) => {
  inMemoryAccessToken = token || null;
};

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  if (inMemoryAccessToken) {
    config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }
  return config;
});

export default axiosInstance;
