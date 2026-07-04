import axios from 'axios';

const API_URL = '/api/schedule';

// Read auth token from URL params (passed from portal)
const getAuthToken = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get('token') || localStorage.getItem('pms-token') || '';
};

// Attach token to every request
const authToken = getAuthToken();
if (authToken) {
  axios.defaults.params = { ...axios.defaults.params, token: authToken };
}

const scheduleApi = {
  getAll: async (projectName = '', version = '', search = '') => {
    const params = { projectName, version };
    if (search) params.search = search;
    const response = await axios.get(API_URL, { params });
    return response.data;
  },

  create: async (projectName = '', version = '', data = {}) => {
    const response = await axios.post(API_URL, {
      projectName: projectName || '',
      version: version || '',
      task: data.task || '',
      subTask: data.subTask || '',
      plannedStartDate: data.plannedStartDate || '',
      plannedEndDate: data.plannedEndDate || '',
      actualStartDate: data.actualStartDate || '',
      actualEndDate: data.actualEndDate || '',
      percentage: data.percentage || 0,
      milestone: data.milestone || false
    });
    return response.data;
  },

  update: async (id, data) => {
    const response = await axios.put(`${API_URL}/${id}`, data);
    return response.data;
  },

  remove: async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  },
};

export default scheduleApi;
