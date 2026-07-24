import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong';
    const errors = error.response?.data?.errors || null;
    const enriched = new Error(message);
    enriched.status = error.response?.status;
    enriched.errors = errors;
    enriched.original = error;
    return Promise.reject(enriched);
  }
);

export default api;
