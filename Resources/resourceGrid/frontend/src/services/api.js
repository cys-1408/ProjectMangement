import axios from "axios";

// Read auth token from URL params (passed from portal)
const getAuthToken = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get('token') || localStorage.getItem('pms-token') || '';
};

const BASE = "/api/resources";

// Attach auth token to every request
const authToken = getAuthToken();
if (authToken) {
  axios.defaults.params = { ...axios.defaults.params, token: authToken };
}

export const getAllResources = (projectName, version) => {
  const params = {};
  if (projectName) params.projectName = projectName;
  if (version) params.version = version;
  return axios.get(BASE, { params });
};
export const createResource = (data) => axios.post(BASE, data);
export const insertResource = (data) => axios.post(`${BASE}/insert`, data);
export const updateResource = (id, data) => axios.put(`${BASE}/${id}`, data);
export const updateCell = (id, col, value) =>
  axios.patch(`${BASE}/${id}/cell`, { col, value });
export const deleteResource = (id) => axios.delete(`${BASE}/${id}`);
