import { createContext, useContext, useEffect, useState } from 'react';
import api, { clearAccessToken, setAccessToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const restoreSession = async () => {
    try {
      // Remove any legacy localStorage token from previous versions
      try {
        localStorage.removeItem('token');
      } catch {
        // ignore storage errors
      }
      // Restore session via HTTP-only refresh cookie
      const res = await api.post('/auth/refresh');
      const token = res.data?.accessToken || res.data?.token;
      if (token) {
        setAccessToken(token);
        setUser(res.data.user);
      } else {
        clearAccessToken();
        setUser(null);
      }
    } catch {
      clearAccessToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    restoreSession();
  }, []);

  const login = async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    setAccessToken(res.data.accessToken || res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const signup = async (formData) => {
    const res = await api.post('/auth/signup', formData);
    setAccessToken(res.data.accessToken || res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local state regardless of network error
    } finally {
      clearAccessToken();
      setUser(null);
    }
  };

  const logoutAll = async () => {
    try {
      await api.post('/auth/logout-all');
    } finally {
      clearAccessToken();
      setUser(null);
    }
  };

  const effectiveStatus =
    user?.accountStatus || (user?.isVerified ? 'Verified' : 'Pending');

  const value = {
    user,
    setUser,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    isVerifiedAlumni: user?.role === 'alumni' && effectiveStatus === 'Verified',
    accountStatus: effectiveStatus,
    login,
    signup,
    logout,
    logoutAll,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
