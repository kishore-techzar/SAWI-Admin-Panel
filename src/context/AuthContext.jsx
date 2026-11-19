import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/auth.api';

// Create the Authentication Context
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // 1. Initialize user from localStorage if already saved
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('sawi_admin_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // 2. Initialize token from localStorage
  const [token, setToken] = useState(() => {
    return localStorage.getItem('sawi_admin_token') || null;
  });

  const [loading, setLoading] = useState(true);

  // 3. Logout function
  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.warn('Backend logout request failed:', error);
    } finally {
      localStorage.removeItem('sawi_admin_token');
      localStorage.removeItem('sawi_admin_user');
      setToken(null);
      setUser(null);
    }
  };

  // 4. On page refresh, fetch fresh profile from backend to ensure token is still valid
  useEffect(() => {
    const initializeAuth = async () => {
      const savedToken = localStorage.getItem('sawi_admin_token');
      if (savedToken) {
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
  }, []);

  // 5. Login function
  const login = async (credentials) => {
    const response = await authApi.login(credentials);
    const { token: accessToken, admin } = response.data;

    // Save credentials to localStorage
    localStorage.setItem('sawi_admin_token', accessToken);
    localStorage.setItem('sawi_admin_user', JSON.stringify(admin));

    // Update state
    setToken(accessToken);
    setUser(admin);

    return response;
  };

  // 6. Permission check helper function
  // Checks if logged-in admin has a specific permission slug (e.g. 'admin.create')
  const hasPermission = (permissionSlug) => {
    if (!user || !user.permissions) return false;
    // Super admin role has unrestricted access
    if (user.role?.slug === 'super_admin' || user.role?.name === 'Super Admin') return true;
    return user.permissions.includes(permissionSlug);
  };

  const value = {
    user,
    setUser,
    token,
    isAuthenticated: !!token,
    loading,
    login,
    logout,
    hasPermission,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Custom Hook to consume AuthContext conveniently
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};