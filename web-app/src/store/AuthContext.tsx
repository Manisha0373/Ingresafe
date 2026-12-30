import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../services/apiClient';
import { profileService } from '../services/profileService';
import type { ProfileResponse } from '../types/api';
import { resolveMediaUrl } from '../utils/helpers';

export interface AuthUser {
  user_id?: number;
  full_name: string;
  email?: string;
  pregnancy_week: number | null;
  allergies?: string | null;
  profile_pic?: string | null;
}

interface AuthContextValue {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoadingProfile: boolean;
  setSession: (token: string, user: AuthUser) => void;
  refreshProfile: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser());
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const setSession = useCallback((newToken: string, newUser: AuthUser) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const refreshProfile = useCallback(async () => {
    const activeToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!activeToken) return;
    setIsLoadingProfile(true);
    try {
      const profile: ProfileResponse = await profileService.getProfile();
      if (profile.status) {
        setUser((prev) => {
          const merged: AuthUser = {
            ...prev,
            full_name: profile.full_name,
            email: profile.email,
            pregnancy_week: profile.pregnancy_week,
            allergies: profile.allergies,
            profile_pic: resolveMediaUrl(profile.profile_pic),
          };
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(merged));
          return merged;
        });
      }
    } catch {
      // Handled by interceptor if 401
    } finally {
      setIsLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void refreshProfile();
    }
  }, [token, refreshProfile]);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('ingresafe:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('ingresafe:unauthorized', handleUnauthorized);
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token),
        isLoadingProfile,
        setSession,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
