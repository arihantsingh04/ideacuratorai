import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const ideasAPI = {
  getAll: (params) => api.get('/ideas', { params }),
  create: (data) => api.post('/ideas', data),
  vote: (id, voteType) => api.post(`/ideas/${id}/vote`, { voteType }),
  comment: (id, data) => api.post(`/ideas/${id}/comments`, data),
  updateStatus: (id, status) => api.patch(`/ideas/${id}/status`, { status }),
  delete: (id) => api.delete(`/ideas/${id}`),
};

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

export const userAPI = {
  getAll: () => api.get('/users'), // For Admin Analytics
  getProfile: (id) => api.get(`/users/${id}`),
};

export const aiAPI = {
  generate: () => api.get('/ai/generate'),
  rewrite: (data) => api.post('/ai/rewrite', data),
  suggestTags: (description) => api.post('/ai/suggest-tags', { description }), // New
};

export default api;