import api from './axios';

// Admin authentication & profile API helpers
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

    // PUT: Update admin profile (name, phone, profile_image)
    updateProfile: async (profileData) => {
        const response = await api.put('/admin/auth/profile', profileData);
        return response.data;
    },

    // POST: Upload admin avatar image file (multipart/form-data)
    uploadAvatar: async (file) => {
        const formData = new FormData();
        formData.append('avatar', file);

        const response = await api.post('/admin/auth/profile/avatar', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // PUT: Change admin password
    changePassword: async (passwordData) => {
        const response = await api.put('/admin/auth/change-password', passwordData);
        return response.data;
    },

    // PUT: Refresh admin access token (sliding idle session)
    refreshToken: async () => {
        const response = await api.post('/admin/auth/refresh');
        return response.data;
    },

    // POST: Admin Logout
    logout: async () => {
        const response = await api.post('/admin/auth/logout');
        return response.data;
    },

    getLoginHistory: (params = {}) => api.get('/admin/auth/login-history', { params }),
    deleteLoginHistoryEntry: (id) => api.delete(`/admin/auth/login-history/${id}`),
    bulkDeleteLoginHistory: (ids) => api.delete('/admin/auth/login-history', { data: { ids } }),

};


