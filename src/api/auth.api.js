import api from './axios';

// Admin authentication API helpers
export const authApi = {
  // POST: Admin Login
  login: async (credentials) => {
    const response = await api.post('/admin/auth/login', credentials);
    return response.data;
  },

  // GET: Fetch currently logged-in admin profile
  getProfile: async () => {
    const response = await api.get('/admin/auth/me');
    return response.data;
  },

  // POST: Admin Logout
  logout: async () => {
    const response = await api.post('/admin/auth/logout');
    return response.data;
  },
};

