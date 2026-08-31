import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { authApi } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string; role?: string }>;
  signup: (name: string, email: string, password: string, role?: string) => Promise<{ success: boolean; message?: string; role?: string }>;
  logout: () => void;
  isOfficer: boolean;
  isCitizen: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('civicfix_token'));
  const [loading, setLoading] = useState<boolean>(true);

  // Restore user session on initial app load if token is stored
  useEffect(() => {
    async function loadUser() {
      const storedToken = localStorage.getItem('civicfix_token');
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const data = await authApi.getMe();
        if (data.success && data.user) {
          setUser(data.user);
        } else {
          localStorage.removeItem('civicfix_token');
          setToken(null);
          setUser(null);
        }
      } catch (err) {
        console.warn('Session verification failed, logging out:', err);
        localStorage.removeItem('civicfix_token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const data = await authApi.login(email, password);
      if (data.success && data.token && data.user) {
        localStorage.setItem('civicfix_token', data.token);
        setToken(data.token);
        setUser(data.user);
        return { success: true, message: data.message, role: data.user.role };
      }
      return { success: false, message: data.message || 'Login failed.' };
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid email or password.';
      return { success: false, message: msg };
    }
  };

  const signup = async (name: string, email: string, password: string, role: string = 'citizen') => {
    try {
      const data = await authApi.signup(name, email, password, role);
      if (data.success && data.token && data.user) {
        localStorage.setItem('civicfix_token', data.token);
        setToken(data.token);
        setUser(data.user);
        return { success: true, message: data.message, role: data.user.role };
      }
      return { success: false, message: data.message || 'Signup failed.' };
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      return { success: false, message: msg };
    }
  };

  const logout = () => {
    localStorage.removeItem('civicfix_token');
    setToken(null);
    setUser(null);
  };

  const isOfficer = user?.role === 'officer';
  const isCitizen = user?.role === 'citizen';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        signup,
        logout,
        isOfficer,
        isCitizen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
