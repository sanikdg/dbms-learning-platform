import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Request to:', config.url, 'with token:', token.substring(0, 20) + '...');
    } else {
      console.log('Request to:', config.url, '(no token)');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only logout if it's not a login/register request
      const isAuthRequest = error.config?.url?.includes('/auth/login') || 
                           error.config?.url?.includes('/auth/register');
      
      if (!isAuthRequest) {
        console.error('401 Unauthorized - logging out');
        console.error('Failed request:', error.config?.url);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Delay redirect slightly to allow error logging
        setTimeout(() => {
          window.location.href = '/login';
        }, 100);
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Query API
export const queryAPI = {
  execute: (data) => api.post('/query/execute', data),
  executeSandbox: (data) => api.post('/query/sandbox', data),
  format: (data) => api.post('/query/format', data),
  validate: (data) => api.post('/query/validate', data),
  getHistory: (page = 1, perPage = 20) => api.get(`/query/history?page=${page}&per_page=${perPage}`),
  deleteHistory: (id) => api.delete(`/query/history/${id}`),
  visualize: (data) => api.post('/query/visualize', data),
  getDatabases: () => api.get('/query/databases'),
};

// Learning API
export const learningAPI = {
  getModules: (level) => api.get(`/learning/modules${level ? `?level=${level}` : ''}`),
  getModule: (id) => api.get(`/learning/modules/${id}`),
  getLesson: (id) => api.get(`/learning/lessons/${id}`),
  getExercise: (id) => api.get(`/learning/exercises/${id}`),
  submitExercise: (id, data) => api.post(`/learning/exercises/${id}/submit`, data),
  getProgress: () => api.get('/learning/progress'),
  markModuleComplete: (id) => api.post(`/learning/progress/module/${id}`),
};

// Database API
export const databaseAPI = {
  getAll: () => api.get('/databases/'),
  getById: (id) => api.get(`/databases/${id}`),
  getSchema: (id) => api.get(`/databases/${id}/schema`),
  getUserDatabases: (userId) => api.get(`/databases/user/${userId}`),
  createUserDatabase: (data) => api.post('/databases/user', data),
};

// Project API
export const projectAPI = {
  getAll: () => api.get('/projects/'),
  getById: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects/', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
};

export default api;
