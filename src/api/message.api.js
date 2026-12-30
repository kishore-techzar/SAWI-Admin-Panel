import axios from 'axios';
import { API_BASE_URL } from './axios';
import { getMobileSession, saveMobileSession, clearMobileSession } from './mobileSession';

/**
 * Axios instance for MOBILE USER endpoints (messaging, deals, reviews, blocks, public profile).
 * Uses its own interceptor because the default admin `api` instance attaches the admin token
 * and force-redirects to /login on 401.
 */
export const mobileHttp = axios.create({
    baseURL: API_BASE_URL,
    timeout: 20000,
});

let refreshPromise = null;

export const refreshMobileToken = async () => {
    const session = getMobileSession();
    if (!session?.refreshToken) {
        throw new Error('No refresh token available. Log in again.');
    }
    if (!refreshPromise) {
        refreshPromise = axios
            .post(`${API_BASE_URL}/auth/refresh`, { refreshToken: session.refreshToken })
            .then((res) => {
                const data = res.data?.data;
                if (!data?.accessToken) throw new Error('Token refresh failed');
                const nextSession = {
                    ...session,
                    user: data.user ?? session.user,
                    accessToken: data.accessToken,
                    refreshToken: data.refreshToken ?? session.refreshToken,
                };
                saveMobileSession(nextSession);
                return nextSession;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
};

mobileHttp.interceptors.request.use((config) => {
    if (!config.skipAuth) {
        const session = getMobileSession();
        if (session?.accessToken) {
            config.headers.Authorization = `Bearer ${session.accessToken}`;
        }
    }
    return config;
});

mobileHttp.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config || {};
        if (error.response?.status === 401 && !original._retried && !original.skipAuth) {
            const session = getMobileSession();
            if (session?.refreshToken) {
                try {
                    const refreshed = await refreshMobileToken();
                    original._retried = true;
                    original.headers = original.headers || {};
                    original.headers.Authorization = `Bearer ${refreshed.accessToken}`;
                    return mobileHttp(original);
                } catch {
                    clearMobileSession();
                }
            }
        }
        return Promise.reject(error);
    }
);

const unwrap = (response) => response.data?.data ?? response.data;

const getErrorMessage = (error) =>
    error?.response?.data?.error?.message || error?.message || 'Request failed';

export const getApiErrorMessage = getErrorMessage;

/* ----------------------------- User auth (mobile) ----------------------------- */

export const mobileAuthApi = {
    login: async ({ email, password, rememberMe = true }) => {
        const response = await axios.post(`${API_BASE_URL}/auth/login`, {
            email,
            password,
            rememberMe,
        });
        return unwrap(response);
    },
    me: async () => unwrap(await mobileHttp.get('/auth/me')),
    logout: async (refreshToken) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/auth/logout`, { refreshToken });
            return unwrap(response);
        } catch {
            return null;
        }
    },
    adoptAccessToken: async (token) => {
        const response = await axios.get(`${API_BASE_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return unwrap(response);
    },
};

/* ------------------------------- Conversations -------------------------------- */

export const messageApi = {
    quickReplies: async (lang = 'en') => {
        const response = await mobileHttp.get('/conversations/quick-replies', {
            headers: { 'Accept-Language': lang },
        });
        return unwrap(response);
    },

    unreadCounts: async () => unwrap(await mobileHttp.get('/conversations/unread-count')),

    listConversations: async ({ tab = 'all', search = '', page = 1, limit = 20 } = {}) => {
        const response = await mobileHttp.get('/conversations', {
            params: { tab, search, page, limit },
        });
        return unwrap(response);
    },

    startConversation: async ({ listing_id, buyer_id, text }) => {
        const body = { listing_id };
        if (buyer_id) body.buyer_id = buyer_id;
        if (text) body.text = text;
        const response = await mobileHttp.post('/conversations', body);
        return unwrap(response);
    },

    getConversation: async (conversationId) =>
        unwrap(await mobileHttp.get(`/conversations/${conversationId}`)),

    deleteConversation: async (conversationId) =>
        unwrap(await mobileHttp.delete(`/conversations/${conversationId}`)),

    /* --------------------------------- Messages --------------------------------- */

    getMessages: async (conversationId, { limit = 50, before_id } = {}) => {
        const params = { limit };
        if (before_id) params.before_id = before_id;
        const response = await mobileHttp.get(`/conversations/${conversationId}/messages`, {
            params,
        });
        return unwrap(response);
    },

    sendMessage: async (conversationId, { text }) =>
        unwrap(
            await mobileHttp.post(`/conversations/${conversationId}/messages`, {
                text,
            })
        ),

    sendImage: async (conversationId, file) => {
        const formData = new FormData();
        formData.append('image', file);
        const response = await mobileHttp.post(
            `/conversations/${conversationId}/messages/image`,
            formData
        );
        return unwrap(response);
    },

    markRead: async (conversationId) =>
        unwrap(await mobileHttp.post(`/conversations/${conversationId}/read`)),

    /* ---------------------------------- Block ----------------------------------- */

    blockConversationUser: async (conversationId) =>
        unwrap(await mobileHttp.post(`/conversations/${conversationId}/block`)),

    unblockConversationUser: async (conversationId) =>
        unwrap(await mobileHttp.delete(`/conversations/${conversationId}/block`)),

    /* ------------------------------ Deal & Review ------------------------------- */

    getDeal: async (conversationId) =>
        unwrap(await mobileHttp.get(`/conversations/${conversationId}/deal`)),

    markSold: async (conversationId, payload = {}) =>
        unwrap(await mobileHttp.post(`/conversations/${conversationId}/deal/mark-sold`, payload)),

    declineDeal: async (conversationId, payload = {}) =>
        unwrap(await mobileHttp.post(`/conversations/${conversationId}/deal/decline`, payload)),

    submitReview: async (conversationId, { rating, comment }) =>
        unwrap(
            await mobileHttp.post(`/conversations/${conversationId}/deal/review`, {
                rating,
                comment,
            })
        ),

    dismissReview: async (conversationId) =>
        unwrap(await mobileHttp.post(`/conversations/${conversationId}/deal/dismiss-review`)),

    pendingReviews: async ({ page = 1, limit = 20, include_dismissed = false } = {}) => {
        const response = await mobileHttp.get('/reviews/pending', {
            params: { page, limit, include_dismissed },
        });
        return unwrap(response);
    },

    /* ------------------------------ Public profile ------------------------------ */

    getUserProfile: async (userId) => unwrap(await mobileHttp.get(`/users/${userId}/profile`)),
};
