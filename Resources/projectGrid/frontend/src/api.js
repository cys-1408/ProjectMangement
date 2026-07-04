import axios from "axios";

const BASE = "/api/projects";

// Attach auth token to every request
const authAxios = axios.create();
authAxios.interceptors.request.use((config) => {
  const token = localStorage.getItem('pms-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Also add to default axios for questionnaire API calls
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('pms-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const fetchProjects    = ()              => authAxios.get(BASE);
export const createProject    = (data)          => authAxios.post(BASE, data);
export const insertProject    = (data)          => authAxios.post(`${BASE}/insert`, data);
export const updateProject    = (id, data)      => authAxios.put(`${BASE}/${id}`, data);
export const updateCell       = (id, col, val)  => authAxios.patch(`${BASE}/${id}/cell`, { col, value: val });
export const deleteProject    = (id)            => authAxios.delete(`${BASE}/${id}`);

// ── Version management ──────────────────────────────────────────
export const addVersion       = (id, versionName, questionnaireId) =>   authAxios.post(`${BASE}/${id}/versions`, { versionName, questionnaireId });
export const deleteVersion    = (id, versionId) =>     authAxios.delete(`${BASE}/${id}/versions/${versionId}`);
export const updateVersion    = (id, versionId, versionName, questionnaireId) =>
  authAxios.put(`${BASE}/${id}/versions/${versionId}`, { versionName, questionnaireId });
export const copyVersion      = (id, versionId) =>     authAxios.post(`${BASE}/${id}/versions/${versionId}/copy`);

export default axios;
