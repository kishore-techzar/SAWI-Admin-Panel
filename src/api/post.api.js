import api from './axios';

export const postApi = {
  getAllPosts: async (params = {}) => {
    const response = await api.get('/admin/posts', { params });
    return response.data;
  },

  getPostById: async (id) => {
    const response = await api.get(`/admin/posts/${id}`);
    return response.data;
  },

  removePost: async (id) => {
    const response = await api.delete(`/admin/posts/${id}`);
    return response.data;
  },

  dismissReports: async (id) => {
    const response = await api.post(`/admin/posts/${id}/dismiss-reports`);
    return response.data;
  },
};
