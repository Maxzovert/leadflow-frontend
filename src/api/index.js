import api from './client';

export const authApi = {
  login: (payload) => api.post('/auth/login', payload),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

export const usersApi = {
  list: (params) => api.get('/users', { params }),
  create: (payload) => api.post('/users', payload),
};

export const leadsApi = {
  list: (params) => api.get('/leads', { params }),
  create: (payload) => api.post('/leads', payload),
  get: (id) => api.get(`/leads/${id}`),
  update: (id, payload) => api.patch(`/leads/${id}`, payload),
  remove: (id) => api.delete(`/leads/${id}`),
  updateStatus: (id, status) => api.patch(`/leads/${id}/status`, { status }),
  assign: (id, assignedTo) => api.patch(`/leads/${id}/assign`, { assignedTo }),
  addNote: (id, note) => api.post(`/leads/${id}/notes`, { note }),
  activity: (id) => api.get(`/leads/${id}/activity`),
};
