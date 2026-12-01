import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: async (data: {
    name: string;
    email: string;
    password: string;
    companyName?: string;
    companyEmail?: string;
    companyId?: string;
    role?: 'admin' | 'employee';
  }) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (data: { name?: string; department?: string; employeeId?: string }) => {
    const response = await api.put('/auth/me', data);
    return response.data;
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.put('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};

// Documents API
export const documentsAPI = {
  upload: async (file: File, metadata?: { description?: string; category?: string; tags?: string[] }) => {
    const formData = new FormData();
    formData.append('file', file);
    if (metadata?.description) formData.append('description', metadata.description);
    if (metadata?.category) formData.append('category', metadata.category);
    if (metadata?.tags) formData.append('tags', JSON.stringify(metadata.tags));

    const response = await api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getAll: async (params?: { page?: number; limit?: number; status?: string; fileType?: string }) => {
    const response = await api.get('/documents', { params });
    return response.data;
  },

  getOne: async (id: string) => {
    const response = await api.get(`/documents/${id}`);
    return response.data;
  },

  update: async (id: string, data: { description?: string; category?: string; tags?: string[] }) => {
    const response = await api.put(`/documents/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/documents/${id}`);
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/documents/stats');
    return response.data;
  },
};

// Chat API
export const chatAPI = {
  sendMessage: async (question: string, sessionId?: string) => {
    const response = await api.post('/chat', { question, sessionId });
    return response.data;
  },

  getHistory: async (params?: { page?: number; limit?: number; sessionId?: string }) => {
    const response = await api.get('/chat/history', { params });
    return response.data;
  },

  getOne: async (id: string) => {
    const response = await api.get(`/chat/${id}`);
    return response.data;
  },

  submitFeedback: async (id: string, feedback: { isHelpful?: boolean; rating?: number; comment?: string }) => {
    const response = await api.post(`/chat/${id}/feedback`, feedback);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/chat/${id}`);
    return response.data;
  },
};

// Analytics API
export const analyticsAPI = {
  getOverview: async (params?: { startDate?: string; endDate?: string }) => {
    const response = await api.get('/analytics/overview', { params });
    return response.data;
  },

  getUnanswered: async (params?: { page?: number; limit?: number }) => {
    const response = await api.get('/analytics/unanswered', { params });
    return response.data;
  },

  getFAQ: async (limit?: number) => {
    const response = await api.get('/analytics/faq', { params: { limit } });
    return response.data;
  },

  getUserActivity: async (params?: { startDate?: string; endDate?: string }) => {
    const response = await api.get('/analytics/user-activity', { params });
    return response.data;
  },

  getDocumentUsage: async () => {
    const response = await api.get('/analytics/document-usage');
    return response.data;
  },

  getFeedback: async () => {
    const response = await api.get('/analytics/feedback');
    return response.data;
  },
};

export default api;
