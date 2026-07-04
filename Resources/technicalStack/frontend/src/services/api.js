import axios from 'axios';

// Read auth token from URL params (passed from portal)
const getAuthToken = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get('token') || localStorage.getItem('pms-token') || '';
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach auth token to every request
const authToken = getAuthToken();
if (authToken) {
  apiClient.defaults.params = { ...apiClient.defaults.params, token: authToken };
}

export const gridService = {
  getRows: async (gridName) => {
    const encodedName = encodeURIComponent(gridName);
    const response = await apiClient.get(`/grids/${encodedName}/rows`);
    return response.data;
  },

  addRow: async (gridName, data) => {
    const encodedName = encodeURIComponent(gridName);
    const response = await apiClient.post(`/grids/${encodedName}/rows`, { data });
    return response.data;
  },

  updateRow: async (id, data) => {
    const response = await apiClient.put(`/grids/rows/${id}`, { data });
    return response.data;
  },

  deleteRow: async (id) => {
    const response = await apiClient.delete(`/grids/rows/${id}`);
    return response.data;
  },
};
