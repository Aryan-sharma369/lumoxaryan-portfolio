/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface AdminUser {
  email: string;
  uid: string;
}

interface AuthContextType {
  user: AdminUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check local storage for persistent session
    const persistedSession = localStorage.getItem('lumoxaryan_admin_session');
    if (persistedSession) {
      try {
        const parsed = JSON.parse(persistedSession);
        if (parsed && parsed.email) {
          setUser({
            email: parsed.email,
            uid: parsed.uid || 'admin-uid-123',
          });
        }
      } catch (e) {
        localStorage.removeItem('lumoxaryan_admin_session');
      }
    }
    
    // Simulate initial loading check for premium visual timing
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setError(null);
    setIsLoading(true);

    // Read configured admin values or fallback to default
    const expectedEmail = (import.meta as any).env.VITE_ADMIN_EMAIL || 'aryan@lumoxaryan.com';
    const expectedPassword = (import.meta as any).env.VITE_ADMIN_PASSWORD || 'admin123';

    return new Promise((resolve) => {
      setTimeout(() => {
        if (email.trim().toLowerCase() === expectedEmail.toLowerCase() && password === expectedPassword) {
          const newUser: AdminUser = {
            email: email.trim().toLowerCase(),
            uid: 'admin-uid-123',
          };
          setUser(newUser);
          localStorage.setItem('lumoxaryan_admin_session', JSON.stringify(newUser));
          setIsLoading(false);
          resolve(true);
        } else {
          setError('Invalid email or administrative password.');
          setIsLoading(false);
          resolve(false);
        }
      }, 1000); // realistic network lag
    });
  };

  const logout = async (): Promise<void> => {
    setIsLoading(true);
    return new Promise((resolve) => {
      setTimeout(() => {
        setUser(null);
        localStorage.removeItem('lumoxaryan_admin_session');
        setIsLoading(false);
        resolve();
      }, 500);
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, error }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
