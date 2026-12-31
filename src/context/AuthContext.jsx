import { createContext, useCallback, useContext, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);
const AUTH_STORAGE_KEY = 'leadfinder_auth_user';
const USER_SCOPED_STORAGE_KEYS = [
  'leadfinder_dismissed_notifications',
  'leadfinder_read_notifications',
  'leadfinder_search_recent_cities',
  'leadfinder_notifications_read',
];

function clearUserWorkspaceStorage() {
  try {
    USER_SCOPED_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch {
    // Ignore storage errors
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const persistSession = useCallback((data, fallbackEmail, fallbackName) => {
    const displayName = (fallbackName || '').trim() || data.name || 'LeadFinder User';
    const parts = displayName.split(/\s+/);
    const initials =
      data.initials ||
      (parts.length >= 2
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        : displayName.slice(0, 2).toUpperCase());

    const sessionUser = {
      email: data.email || fallbackEmail,
      name: displayName,
      initials,
      plan: data.plan || 'Pro Plan',
      role: data.role || 'user',
      token: data.token,
    };

    clearUserWorkspaceStorage();
    setUser(sessionUser);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionUser));
    } catch {
      // Ignore storage errors
    }
    return sessionUser;
  }, []);

  const login = useCallback(
    async (email, password, name) => {
      const cleanEmail = (email || '').trim();
      const data = await api.login(cleanEmail, password || '');
      return persistSession(data, cleanEmail, name);
    },
    [persistSession]
  );

  const register = useCallback(
    async (name, email, password) => {
      const cleanEmail = (email || '').trim();
      const cleanName = (name || '').trim();
      const data = await api.register(cleanName, cleanEmail, password || '');
      return persistSession(data, cleanEmail, cleanName);
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    setUser(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      clearUserWorkspaceStorage();
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
