import { encryptionService } from './EncryptionService';

interface AuthToken {
  token: string;
  refreshToken: string;
  expiresAt: number;
}

interface User {
  id: string;
  email: string;
  username: string;
  roles: string[];
}

interface AuthState {
  user: User | null;
  token: AuthToken | null;
  isAuthenticated: boolean;
}

class AuthService {
  private state: AuthState;
  private readonly storageKey = 'auth_state';
  private readonly tokenRefreshThreshold = 5 * 60 * 1000; // 5 minutes in milliseconds
  private refreshTimeout: NodeJS.Timeout | null = null;

  constructor() {
    this.state = this.loadState();
    this.setupTokenRefresh();
  }

  // Initialize state from storage
  private loadState(): AuthState {
    const defaultState: AuthState = {
      user: null,
      token: null,
      isAuthenticated: false,
    };

    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return defaultState;

      const decrypted = encryptionService.decrypt(stored);
      return {
        ...defaultState,
        ...decrypted,
        isAuthenticated: !!decrypted.token,
      };
    } catch (error) {
      console.error('Failed to load auth state:', error);
      return defaultState;
    }
  }

  // Save state to storage
  private saveState(): void {
    try {
      const encrypted = encryptionService.encrypt(this.state);
      localStorage.setItem(this.storageKey, encrypted);
    } catch (error) {
      console.error('Failed to save auth state:', error);
    }
  }

  // Set up automatic token refresh
  private setupTokenRefresh(): void {
    if (this.refreshTimeout) {
      clearTimeout(this.refreshTimeout);
    }

    if (!this.state.token?.expiresAt) return;

    const now = Date.now();
    const timeUntilRefresh = this.state.token.expiresAt - now - this.tokenRefreshThreshold;

    if (timeUntilRefresh > 0) {
      this.refreshTimeout = setTimeout(() => {
        this.refreshToken();
      }, timeUntilRefresh);
    } else {
      this.refreshToken();
    }
  }

  // Login user
  async login(email: string, password: string): Promise<void> {
    try {
      // Hash password before sending
      const hashedPassword = encryptionService.hash(password);

      // Make API call to login endpoint
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password: hashedPassword }),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const data = await response.json();

      this.state = {
        user: data.user,
        token: data.token,
        isAuthenticated: true,
      };

      this.saveState();
      this.setupTokenRefresh();
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  // Logout user
  async logout(): Promise<void> {
    try {
      if (this.state.token) {
        // Make API call to logout endpoint
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: this.getAuthHeaders(),
        });
      }
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      this.state = {
        user: null,
        token: null,
        isAuthenticated: false,
      };
      this.saveState();
      if (this.refreshTimeout) {
        clearTimeout(this.refreshTimeout);
      }
    }
  }

  // Refresh token
  private async refreshToken(): Promise<void> {
    try {
      if (!this.state.token?.refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken: this.state.token.refreshToken }),
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      const data = await response.json();
      this.state.token = data.token;
      this.saveState();
      this.setupTokenRefresh();
    } catch (error) {
      console.error('Token refresh failed:', error);
      this.logout();
    }
  }

  // Get authentication headers
  getAuthHeaders(): HeadersInit {
    return {
      Authorization: `Bearer ${this.state.token?.token || ''}`,
      'Content-Type': 'application/json',
    };
  }

  // Check if user has specific role
  hasRole(role: string): boolean {
    return this.state.user?.roles.includes(role) || false;
  }

  // Check if user has any of the specified roles
  hasAnyRole(roles: string[]): boolean {
    return roles.some(role => this.hasRole(role));
  }

  // Check if user has all of the specified roles
  hasAllRoles(roles: string[]): boolean {
    return roles.every(role => this.hasRole(role));
  }

  // Get current user
  getCurrentUser(): User | null {
    return this.state.user;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.state.isAuthenticated;
  }

  // Check if token is expired
  isTokenExpired(): boolean {
    if (!this.state.token?.expiresAt) return true;
    return Date.now() >= this.state.token.expiresAt;
  }

  // Update user data
  updateUser(userData: Partial<User>): void {
    if (this.state.user) {
      this.state.user = {
        ...this.state.user,
        ...userData,
      };
      this.saveState();
    }
  }
}

// Create a singleton instance
export const authService = new AuthService();

// Export the class for testing and custom instances
export default AuthService;
