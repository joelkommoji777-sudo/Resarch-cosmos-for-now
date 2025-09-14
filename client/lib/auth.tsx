import React, { createContext, useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { authApi, User } from "./api";

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, name?: string, grade?: string, interests?: string[], password?: string) => Promise<User>;
  signin: (email: string, password: string) => Promise<User>;
  signup: (email: string, password: string, name?: string, grade?: string, interests?: string[]) => Promise<User>;
  logout: () => Promise<void>;
  loading: boolean;
  checkAuth: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check authentication status on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      setLoading(true);
      console.log('🔄 Checking authentication status...');
      console.log('🔑 Current session token in localStorage:', localStorage.getItem('simpleAuth_token') ? `${localStorage.getItem('simpleAuth_token').substring(0, 8)}...` : 'None');
      const response = await authApi.getMe();
      console.log('🔄 Auth check response:', response);
      
      if (response.success && response.user) {
        console.log('✅ User is authenticated:', response.user);
        setUser(response.user);
      } else {
        console.log('ℹ️ User is not authenticated');
        setUser(null);
      }
    } catch (error) {
      console.log('ℹ️ Auth check failed (user not logged in):', error.message);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, name?: string, grade?: string, interests?: string[], password?: string) => {
    try {
      setLoading(true);
      console.log('🔐 Attempting login for:', email);
      const response = await authApi.login(email, name, grade, interests, password);
      console.log('🔐 Login response:', response);
      
      if (response.success) {
        setUser(response.user);
        console.log('✅ User logged in successfully:', response.user);
        
        // Store session token in localStorage for API requests
        if (response.session && response.session.token) {
          console.log('🔑 Session token received:', response.session.token);
          console.log('🔑 Session token length:', response.session.token.length);
          localStorage.setItem('simpleAuth_token', response.session.token);
          console.log('🔑 Session token stored in localStorage');
          
          // Verify storage immediately
          const storedToken = localStorage.getItem('simpleAuth_token');
          console.log('🔑 Verification - token in localStorage:', storedToken ? `${storedToken.substring(0, 8)}...` : 'None');
          console.log('🔑 Verification - token length:', storedToken ? storedToken.length : 0);
          
          // Test if we can retrieve it immediately
          if (storedToken !== response.session.token) {
            console.error('❌ Token storage verification failed!');
            throw new Error('Session token storage failed');
          }
        } else {
          console.error('❌ No session token in response:', response.session);
          throw new Error('No session token received');
        }
        
        return response.user;
      } else {
        throw new Error('Login failed');
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signin = async (email: string, password: string) => {
    try {
      setLoading(true);
      console.log('🔐 Attempting signin for:', email);
      const response = await authApi.signin(email, password);
      console.log('🔐 Signin response:', response);
      
      if (response.success) {
        setUser(response.user);
        console.log('✅ User signed in successfully:', response.user);
        
        // Store session token in localStorage for API requests
        if (response.session && response.session.token) {
          console.log('🔑 Session token received:', response.session.token);
          localStorage.setItem('simpleAuth_token', response.session.token);
          console.log('🔑 Session token stored in localStorage');
        } else {
          console.error('❌ No session token in response:', response.session);
          throw new Error('No session token received');
        }
        
        return response.user;
      } else {
        throw new Error('Sign in failed');
      }
    } catch (error) {
      console.error('❌ Signin error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, password: string, name?: string, grade?: string, interests?: string[]) => {
    try {
      setLoading(true);
      console.log('🔐 Attempting signup for:', email);
      const response = await authApi.signup(email, password, name, grade, interests);
      console.log('🔐 Signup response:', response);
      
      if (response.success) {
        setUser(response.user);
        console.log('✅ User signed up successfully:', response.user);
        
        // Store session token in localStorage for API requests
        if (response.session && response.session.token) {
          console.log('🔑 Session token received:', response.session.token);
          localStorage.setItem('simpleAuth_token', response.session.token);
          console.log('🔑 Session token stored in localStorage');
        } else {
          console.error('❌ No session token in response:', response.session);
          throw new Error('No session token received');
        }
        
        return response.user;
      } else {
        throw new Error('Sign up failed');
      }
    } catch (error) {
      console.error('❌ Signup error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      // Clear session token from localStorage
      localStorage.removeItem('simpleAuth_token');
      console.log('🔑 Session token cleared from localStorage');
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, login, signin, signup, logout, loading, checkAuth }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function ProtectedRoute({ children }: { children: JSX.Element }) {
  const auth = useAuth();
  
  // Show loading state while checking authentication
  if (auth.loading) {
    return (
      <div className="min-h-screen space-bg relative flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00B4D8] mx-auto mb-4"></div>
          <div className="text-[#00B4D8] text-lg">Checking authentication...</div>
        </div>
      </div>
    );
  }
  
  // Redirect to auth if not authenticated
  if (!auth.isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }
  
  return children;
}
