import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
export const SERVER_BASE_URL = API_BASE_URL.replace(/\/api\/v1\/?$/, '');

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('sawi_admin_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new Event('sawi:api-activity'));
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('sawi_admin_token');
            localStorage.removeItem('sawi_admin_user');
            localStorage.removeItem('sawi_admin_last_activity');

            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
