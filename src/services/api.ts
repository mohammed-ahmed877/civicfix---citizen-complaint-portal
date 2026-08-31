import axios from 'axios';
import { Complaint, SummaryStats, User } from '../types';

// Create a configured Axios instance
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to automatically attach JWT token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('civicfix_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API calls
export const authApi = {
  login: async (email: string, password: string) => {
    const res = await api.post<{ success: boolean; token: string; user: User; message: string }>(
      '/auth/login',
      { email, password }
    );
    return res.data;
  },

  signup: async (name: string, email: string, password: string, role: string = 'citizen') => {
    const res = await api.post<{ success: boolean; token: string; user: User; message: string }>(
      '/auth/signup',
      { name, email, password, role }
    );
    return res.data;
  },

  getMe: async () => {
    const res = await api.get<{ success: boolean; user: User }>('/auth/me');
    return res.data;
  },
};

// Complaint API calls
export const complaintApi = {
  // 1. Get all public complaints with optional filters
  getComplaints: async (params?: {
    search?: string;
    category?: string;
    status?: string;
    area?: string;
    priority?: string;
  }) => {
    const res = await api.get<{ success: boolean; count: number; complaints: Complaint[] }>(
      '/complaints',
      { params }
    );
    return res.data;
  },

  // 2. Get complaints filed by the current logged-in citizen
  getMyComplaints: async () => {
    const res = await api.get<{ success: boolean; count: number; complaints: Complaint[] }>(
      '/complaints/mine'
    );
    return res.data;
  },

  // 3. Get single complaint details
  getComplaintById: async (id: string) => {
    const res = await api.get<{ success: boolean; complaint: Complaint; message?: string }>(`/complaints/${id}`);
    return res.data;
  },

  // 4. Create new complaint
  createComplaint: async (data: {
    title: string;
    category: string;
    description: string;
    area: string;
  }) => {
    const res = await api.post<{ success: boolean; message: string; complaint: Complaint }>(
      '/complaints',
      data
    );
    return res.data;
  },

  // 5. Check for duplicate/similar complaints
  checkSimilar: async (category: string, area: string) => {
    const res = await api.get<{ success: boolean; count: number; similar: Complaint[] }>(
      '/complaints/similar',
      { params: { category, area } }
    );
    return res.data;
  },

  // 6. Upvote complaint
  toggleUpvote: async (id: string) => {
    const res = await api.patch<{
      success: boolean;
      message: string;
      hasUpvoted: boolean;
      complaint: Complaint;
    }>(`/complaints/${id}/upvote`);
    return res.data;
  },

  // 7. Update status and officer remarks (Officer only)
  updateStatus: async (
    id: string,
    data: { status?: string; officerRemark?: string }
  ) => {
    const res = await api.patch<{ success: boolean; message: string; complaint: Complaint }>(
      `/complaints/${id}/status`,
      data
    );
    return res.data;
  },

  // 8. Submit feedback rating & comment (Citizen only)
  submitFeedback: async (
    id: string,
    data: { feedbackRating: number; feedbackComment?: string }
  ) => {
    const res = await api.patch<{ success: boolean; message: string; complaint: Complaint }>(
      `/complaints/${id}/feedback`,
      data
    );
    return res.data;
  },

  // 9. Overall summary statistics
  getStats: async () => {
    const res = await api.get<{ success: boolean; stats: SummaryStats }>(
      '/complaints/stats/summary'
    );
    return res.data;
  },

  // 10. Download CSV Export
  exportCsvUrl: '/api/complaints/export',
};

// AI Briefing API call
export const aiApi = {
  getOfficerSummary: async (stats: Partial<SummaryStats>) => {
    const res = await api.post<{ success: boolean; source: string; summary: string }>(
      '/ai/officer-summary',
      stats
    );
    return res.data;
  },
};

export default api;
