import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const message = error.response?.data?.message || '';

    // Clear stale credentials on 401 (except login failure) or deactivated account
    if (
      (status === 401 && !url.includes('/auth/login')) ||
      (status === 403 && message.toLowerCase().includes('deactivated'))
    ) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth:logout'));
    }

    return Promise.reject(error);
  }
);

export const getImageUrl = (photoPath, fallbackName = 'User') => {
  if (!photoPath) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(
      fallbackName
    )}&background=f43f5e&color=ffffff&size=400&bold=true`;
  }
  if (
    photoPath.startsWith('http://') ||
    photoPath.startsWith('https://') ||
    photoPath.startsWith('data:') ||
    photoPath.startsWith('blob:')
  ) {
    return photoPath;
  }
  return `${API_BASE_URL}${photoPath.startsWith('/') ? '' : '/'}${photoPath}`;
};

export default api;
