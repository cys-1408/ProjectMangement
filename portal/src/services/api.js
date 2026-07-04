import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pms-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('pms-token');
      localStorage.removeItem('pms-user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth API ──

export const authApi = {
  login: (username, password) =>
    api.post('/auth/login', { username, password }).then((r) => r.data),

  register: (userData) =>
    api.post('/auth/register', userData).then((r) => r.data),

  checkAdminExists: () =>
    api.get('/auth/admin-exists').then((r) => r.data),

  registerFirstAdmin: (username, password, displayName) =>
    api.post('/auth/register-first-admin', { username, password, displayName }).then((r) => r.data),

  getMe: () =>
    api.get('/auth/me').then((r) => r.data),

  changePassword: (currentPassword, newPassword) =>
    api.put('/auth/password', { currentPassword, newPassword }).then((r) => r.data),
};

// ── Admin API ──

export const adminApi = {
  getUsers: () =>
    api.get('/admin/users').then((r) => r.data),

  getUser: (id) =>
    api.get(`/admin/users/${id}`).then((r) => r.data),

  updateUser: (id, data) =>
    api.put(`/admin/users/${id}`, data).then((r) => r.data),

  deleteUser: (id) =>
    api.delete(`/admin/users/${id}`).then((r) => r.data),

  deleteUserPermanently: (id) =>
    api.delete(`/admin/users/permanent/${id}`).then((r) => r.data),

  resetPassword: (id, newPassword) =>
    api.post(`/admin/users/reset-password/${id}`, { newPassword }).then((r) => r.data),

  getStats: () =>
    api.get('/admin/stats').then((r) => r.data),
};

// ── Grid URLs (for opening in new tabs) ──

export const GRID_LINKS = [
  { name: 'Technical Stack', url: 'http://localhost:5173', desc: 'Manage technical stack items', icon: 'TS' },
  { name: 'Queries & Responses', url: 'http://localhost:5174', desc: 'Manage queries and responses', icon: 'Q&R' },
  { name: 'Resource Grid', url: 'http://localhost:3001', desc: 'Manage resource allocation', icon: 'RG' },
  { name: 'Assumptions', url: 'http://localhost:5175', desc: 'Manage project assumptions', icon: 'AG' },
  { name: 'Dependencies', url: 'http://localhost:3002', desc: 'Manage project dependencies', icon: 'DG' },
  { name: 'Features Grid', url: 'http://localhost:3003', desc: 'Manage project features', icon: 'FG' },
  { name: 'Streams Grid', url: 'http://localhost:3004', desc: 'Manage stream allocation', icon: 'SG' },
  { name: 'Out of Scope', url: 'http://localhost:3005', desc: 'Manage out of scope items', icon: 'OS' },
  { name: 'Milestones', url: 'http://localhost:3006', desc: 'Manage project milestones', icon: 'MS' },
  { name: 'Project Schedule', url: 'http://localhost:3007', desc: 'Manage project schedules', icon: 'PS' },
];

export const getGridUrlWithToken = (baseUrl, token) => {
  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}token=${encodeURIComponent(token)}`;
};

// ── Features Grid API ──

const FEATURES_API = 'http://localhost:5006/api/features';

const featuresApi = axios.create({
  baseURL: FEATURES_API,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to features requests
featuresApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('pms-token');
  if (token) {
    config.params = { ...config.params, token };
  }
  return config;
});

export const featureGridApi = {
  getFeatures: (projectName, version) =>
    featuresApi.get('/', { params: { projectName: projectName || '', version: version || '' } }).then(r => r.data),

  createFeature: (data) =>
    featuresApi.post('/', data).then(r => r.data),

  updateFeature: (id, data) =>
    featuresApi.put(`/${id}`, data).then(r => r.data),

  deleteFeature: (id) =>
    featuresApi.delete(`/${id}`).then(r => r.data),
};

// ── Questionnaire API ──

const QA_API = 'http://localhost:5010/api/v1';

const qaApi = axios.create({
  baseURL: QA_API,
  headers: { 'Content-Type': 'application/json' },
});

export const questionnaireApi = {
  createQuestionnaire: (title) =>
    qaApi.post('/questionnaires', { title, description: '' }).then(r => r.data),

  getStatus: (questionnaireId) =>
    qaApi.get(`/questionnaires/status/${questionnaireId}`).then(r => r.data),

  getAllStatus: () =>
    qaApi.get('/questionnaires/status').then(r => r.data),

  getById: (id) =>
    qaApi.get(`/questionnaires/${id}`).then(r => r.data),

  getQuestions: (questionnaireId) =>
    qaApi.get(`/questions/questionnaire/${questionnaireId}`).then(r => r.data),
};

export const QUESTIONNAIRE_URL = 'http://localhost:5177';

export default api;
