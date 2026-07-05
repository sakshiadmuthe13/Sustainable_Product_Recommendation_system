import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { User, UserRole } from '@/types';
import { isStrongPassword } from '@/lib/utils';
import { loginUser, registerUser } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<{ ok: boolean; error?: string }>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'eco_finder_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // Load user from localStorage on first render
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as User;
        setUser(parsed);
      }
    } catch {
      // ignore storage errors in demo
    }
  }, []);

  // Keep storage in sync when user changes
  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore storage errors in demo
    }
  }, [user]);

  const login = useCallback(async (email: string, password: string, role: UserRole): Promise<{ ok: boolean; error?: string }> => {
    if (!email || !isStrongPassword(password)) {
      return { ok: false, error: 'Invalid credentials. Please check your email and password.' };
    }
    try {
      const res = await loginUser(email, password, role);
      const realUser = res.user;
      if (role && realUser.role !== role) {
        return { ok: false, error: 'You do not have admin access.' };
      }
      setUser(realUser);
      return { ok: true };
    } catch (err: any) {
      const raw = String(err?.message || '');
      const normalized = raw.toLowerCase();
      if (role === 'admin' && (normalized.includes('admin') || normalized.includes('role'))) {
        return { ok: false, error: 'You do not have admin access.' };
      }
      return { ok: false, error: 'Invalid credentials. Please check your email and password.' };
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, role: UserRole): Promise<boolean> => {
    if (!name || !email || !isStrongPassword(password)) return false;
    try {
      const res = await registerUser(name, email, password, role);
      setUser(res.user);
      return true;
    } catch {
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
