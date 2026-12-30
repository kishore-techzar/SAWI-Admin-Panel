/**
 * Demo mobile-user session store.
 *
 * The admin panel authenticates with an ADMIN token (`sawi_admin_token`).
 * Mobile messaging endpoints (`/conversations`, `/blocks`, `/reviews`, socket.io)
 * authenticate with a USER token from `POST /api/v1/auth/login`.
 *
 * This module keeps that separate user session for the Messages reference page
 * without touching the admin session.
 */
const SESSION_KEY = 'sawi_demo_user_session';
const SESSION_EVENT = 'sawi:user-session-change';

export const getMobileSession = () => {
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed && parsed.accessToken ? parsed : null;
    } catch {
        return null;
    }
};

export const saveMobileSession = (session) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event(SESSION_EVENT));
};

export const clearMobileSession = () => {
    localStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event(SESSION_EVENT));
};

export const subscribeMobileSession = (callback) => {
    window.addEventListener(SESSION_EVENT, callback);
    return () => window.removeEventListener(SESSION_EVENT, callback);
};
