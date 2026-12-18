import axios from 'axios';

// Centralized Axios instance configured from environment variable with local fallback
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Consistent error message extractor for API failures
export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please make sure the API server is running.';
  }
  if (!error.response) {
    return `Cannot reach the API server at ${API_BASE_URL}. Start json-server with "npm run server".`;
  }
  if (error.response.status === 404) {
    return 'The requested record was not found.';
  }
  return error.response.data?.message || fallback;
}

// Doctors REST resource
export const doctorsApi = {
  getAll: async () => {
    const { data } = await apiClient.get('/doctors');
    return data;
  },
  getById: async (id) => {
    const { data } = await apiClient.get(`/doctors/${id}`);
    return data;
  },
};

// Appointments REST resource (Full CRUD)
export const appointmentsApi = {
  getAll: async () => {
    const { data } = await apiClient.get('/appointments');
    return data;
  },
  getById: async (id) => {
    const { data } = await apiClient.get(`/appointments/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await apiClient.post('/appointments', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await apiClient.put(`/appointments/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await apiClient.delete(`/appointments/${id}`);
    return data;
  },
};
