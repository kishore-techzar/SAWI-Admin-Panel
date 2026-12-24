import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { authApi } from '../api/auth.api';

const AuthContext = createContext(null);

const ADMIN_IDLE_TIMEOUT_MINUTES = Number(import.meta.env.VITE_ADMIN_IDLE_TIMEOUT_MINUTES) || 30;
const IDLE_TIMEOUT_MS = ADMIN_IDLE_TIMEOUT_MINUTES * 60 * 1000;
const TOKEN_REFRESH_INTERVAL_MS = 5 * 60 * 1000;
const IDLE_CHECK_INTERVAL_MS = 15 * 1000;
const ACTIVITY_PERSIST_THROTTLE_MS = 1000;

const LAST_ACTIVITY_KEY = 'sawi_admin_last_activity';
const API_ACTIVITY_EVENT = 'sawi:api-activity';
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'click', 'keydown', 'scroll', 'wheel', 'touchstart'];

const readStoredActivity = () => {
    const value = Number(localStorage.getItem(LAST_ACTIVITY_KEY));
    return Number.isFinite(value) && value > 0 ? value : Date.now();
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('sawi_admin_user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem('sawi_admin_token') || null;
    });

    const [loading, setLoading] = useState(true);

    const lastActivityRef = useRef(0);
    const lastRefreshRef = useRef(0);
    const isRefreshingRef = useRef(false);
    const isLoggingOutRef = useRef(false);

    const logout = useCallback(async () => {
        try {
            await authApi.logout();
        } catch (error) {
            console.warn('Backend logout request failed:', error);
        } finally {
            localStorage.removeItem('sawi_admin_token');
            localStorage.removeItem('sawi_admin_user');
            localStorage.removeItem(LAST_ACTIVITY_KEY);
            setToken(null);
            setUser(null);
        }
    }, []);

    const refreshSession = useCallback(async () => {
        if (isRefreshingRef.current) return;
        isRefreshingRef.current = true;
        lastRefreshRef.current = Date.now();
        try {
            const response = await authApi.refreshToken();
            const newToken = response?.data?.token;
            if (newToken) {
                localStorage.setItem('sawi_admin_token', newToken);
                setToken(newToken);
            }
        } catch (error) {
            console.warn('Admin session refresh failed:', error);
        } finally {
            isRefreshingRef.current = false;
        }
    }, []);

    useEffect(() => {
        const initializeAuth = async () => {
            const savedToken = localStorage.getItem('sawi_admin_token');
            if (savedToken) {
                const storedActivity = readStoredActivity();
                if (Date.now() - storedActivity >= IDLE_TIMEOUT_MS) {
                    lastActivityRef.current = Date.now();
                    localStorage.removeItem('sawi_admin_token');
                    localStorage.removeItem('sawi_admin_user');
                    localStorage.removeItem(LAST_ACTIVITY_KEY);
                    setToken(null);
                    setUser(null);
                    setLoading(false);
                    return;
                }

                lastActivityRef.current = storedActivity;
                lastRefreshRef.current = Date.now();

                try {
                    const response = await authApi.getProfile();
                    if (response?.data?.admin) {
                        setUser(response.data.admin);
                        localStorage.setItem('sawi_admin_user', JSON.stringify(response.data.admin));
                    }
                } catch (error) {
                    console.warn('Session expired or invalid, clearing local session:', error);
                    logout();
                }
            }
            setLoading(false);
        };

        initializeAuth();
    }, [logout]);

    const login = async (credentials) => {
        const response = await authApi.login(credentials);
        const { token: accessToken, admin } = response.data;

        const now = Date.now();
        lastActivityRef.current = now;
        lastRefreshRef.current = now;
        localStorage.setItem(LAST_ACTIVITY_KEY, String(now));

        localStorage.setItem('sawi_admin_token', accessToken);
        localStorage.setItem('sawi_admin_user', JSON.stringify(admin));

        setToken(accessToken);
        setUser(admin);

        return response;
    };

    const isAuthenticated = !!token;

    useEffect(() => {
        if (!isAuthenticated) return;

        let lastPersistAt = 0;

        const persistActivity = (now) => {
            if (now - lastPersistAt >= ACTIVITY_PERSIST_THROTTLE_MS) {
                localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
                lastPersistAt = now;
            }
        };

        const forceIdleLogout = () => {
            if (isLoggingOutRef.current) return;
            isLoggingOutRef.current = true;
            logout().finally(() => {
                isLoggingOutRef.current = false;
            });
        };

        const checkIdle = () => {
            if (Date.now() - lastActivityRef.current >= IDLE_TIMEOUT_MS) {
                forceIdleLogout();
            }
        };

        const handleActivity = () => {
            const now = Date.now();
            if (now - lastActivityRef.current >= IDLE_TIMEOUT_MS) {
                forceIdleLogout();
                return;
            }

            lastActivityRef.current = now;
            persistActivity(now);

            if (now - lastRefreshRef.current >= TOKEN_REFRESH_INTERVAL_MS) {
                refreshSession();
            }
        };

        const handleStorage = (event) => {
            if (event.key === LAST_ACTIVITY_KEY && event.newValue) {
                const value = Number(event.newValue);
                if (Number.isFinite(value) && value > lastActivityRef.current) {
                    lastActivityRef.current = value;
                }
            }
            if (event.key === 'sawi_admin_token' && !event.newValue) {
                localStorage.removeItem(LAST_ACTIVITY_KEY);
                setToken(null);
                setUser(null);
            }
        };

        ACTIVITY_EVENTS.forEach((eventName) => {
            window.addEventListener(eventName, handleActivity, { passive: true });
        });
        window.addEventListener(API_ACTIVITY_EVENT, handleActivity);
        window.addEventListener('storage', handleStorage);
        window.addEventListener('focus', checkIdle);
        document.addEventListener('visibilitychange', checkIdle);
        const intervalId = window.setInterval(checkIdle, IDLE_CHECK_INTERVAL_MS);

        checkIdle();

        return () => {
            ACTIVITY_EVENTS.forEach((eventName) => {
                window.removeEventListener(eventName, handleActivity);
            });
            window.removeEventListener(API_ACTIVITY_EVENT, handleActivity);
            window.removeEventListener('storage', handleStorage);
            window.removeEventListener('focus', checkIdle);
            document.removeEventListener('visibilitychange', checkIdle);
            window.clearInterval(intervalId);
        };
    }, [isAuthenticated, logout, refreshSession]);

    const hasPermission = (permissionSlug) => {
        if (!user || !user.permissions) return false;
        if (user.role?.slug === 'super_admin' || user.role?.name === 'Super Admin') return true;
        return user.permissions.includes(permissionSlug);
    };

    const value = { user, setUser, token, isAuthenticated, loading, login, logout, hasPermission, };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
