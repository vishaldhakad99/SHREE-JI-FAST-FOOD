import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import api from '../services/api';
import { AdminUser } from '../types';

interface AuthContextType {
  user: AdminUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (token: string, user: AdminUser) => void;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  loading: true,
  login: () => {},
  logout: async () => {},
  checkAuth: async () => {},
});

const readSavedAdmin = (): AdminUser | null => {
  try {
    const saved = localStorage.getItem('shreeji_admin_user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(readSavedAdmin);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem('shreeji_admin_token');
    const onAdminRoute = window.location.pathname.startsWith('/admin');

    // Avoid firing an unnecessary 401 /auth/me request for normal customer visits
    if (!token && !onAdminRoute) {
      setLoading(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      if (res.data?.success && res.data?.admin) {
        setUser(res.data.admin);
        localStorage.setItem('shreeji_admin_user', JSON.stringify(res.data.admin));
      } else {
        setUser(null);
        localStorage.removeItem('shreeji_admin_user');
        localStorage.removeItem('shreeji_admin_token');
      }
    } catch {
      setUser(null);
      localStorage.removeItem('shreeji_admin_user');
      localStorage.removeItem('shreeji_admin_token');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback((token: string, adminUser: AdminUser) => {
    localStorage.setItem('shreeji_admin_token', token);
    localStorage.setItem('shreeji_admin_user', JSON.stringify(adminUser));
    setUser(adminUser);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      console.warn('Logout request failed or server unreachable:', e);
    } finally {
      localStorage.removeItem('shreeji_admin_token');
      localStorage.removeItem('shreeji_admin_user');
      setUser(null);
    }
  }, []);

  const contextValue = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      loading,
      login,
      logout,
      checkAuth,
    }),
    [user, loading, login, logout, checkAuth]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
