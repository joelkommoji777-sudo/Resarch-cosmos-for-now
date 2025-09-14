// Simplified authentication for debugging
import { authApi } from './api';

export interface SimpleUser {
  id: string;
  email: string;
  name: string;
  interests?: string[];
  resume?: any;
}

class SimpleAuth {
  private user: SimpleUser | null = null;
  private sessionToken: string | null = null;

  async login(email: string, name?: string, grade?: string, interests?: string[]): Promise<SimpleUser> {
    console.log('🔐 SimpleAuth: Attempting login for', email);
    
    try {
      const response = await authApi.login(email, name, grade, interests);
      console.log('🔐 SimpleAuth: Login response', response);
      
      if (response.success) {
        this.user = response.user;
        this.sessionToken = response.session.token;
        
        // Store in localStorage for debugging
        localStorage.setItem('simpleAuth_user', JSON.stringify(this.user));
        localStorage.setItem('simpleAuth_token', this.sessionToken);
        
        console.log('✅ SimpleAuth: User logged in successfully');
        return this.user;
      } else {
        throw new Error('Login failed');
      }
    } catch (error) {
      console.error('❌ SimpleAuth: Login failed', error);
      throw error;
    }
  }

  async checkAuth(): Promise<SimpleUser | null> {
    console.log('🔄 SimpleAuth: Checking authentication...');
    
    // Try to get from localStorage first
    const storedUser = localStorage.getItem('simpleAuth_user');
    const storedToken = localStorage.getItem('simpleAuth_token');
    
    if (storedUser && storedToken) {
      console.log('🔄 SimpleAuth: Found stored user data');
      this.user = JSON.parse(storedUser);
      this.sessionToken = storedToken;
      return this.user;
    }
    
    // Try to get from API
    try {
      const response = await authApi.getMe();
      console.log('🔄 SimpleAuth: API response', response);
      
      if (response.success && response.user) {
        this.user = response.user;
        console.log('✅ SimpleAuth: User authenticated via API');
        return this.user;
      } else {
        console.log('ℹ️ SimpleAuth: User not authenticated');
        this.user = null;
        return null;
      }
    } catch (error) {
      console.log('ℹ️ SimpleAuth: Auth check failed', error.message);
      this.user = null;
      return null;
    }
  }

  logout(): void {
    console.log('🚪 SimpleAuth: Logging out');
    this.user = null;
    this.sessionToken = null;
    localStorage.removeItem('simpleAuth_user');
    localStorage.removeItem('simpleAuth_token');
  }

  getCurrentUser(): SimpleUser | null {
    return this.user;
  }

  isAuthenticated(): boolean {
    return !!this.user;
  }

  getSessionToken(): string | null {
    return this.sessionToken;
  }
}

export const simpleAuth = new SimpleAuth();
