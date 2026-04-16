import { User } from '@/features/auth/services/types';
import { AuthUtils } from '@/features/auth/services/utils/AuthUtils';

export class SecurityService {
  private currentUser: User | null = null;
  private authStateSubscribers: ((user: User | null) => void)[] = [];
  private utils: AuthUtils;

  constructor() {
    this.utils = new AuthUtils();
  }

  async validateCredentials(email: string, password: string): Promise<boolean> {
    if (!this.utils.isValidEmail(email)) {
      throw new Error('Invalid email format');
    }

    if (!this.utils.isValidPassword(password)) {
      throw new Error('Invalid password format');
    }

    // Here you would typically validate against your backend
    return true;
  }

  async validatePassword(password: string): Promise<boolean> {
    if (!this.utils.isValidPassword(password)) {
      throw new Error('Password does not meet security requirements');
    }

    if (this.utils.isCommonPassword(password)) {
      throw new Error('Password is too common');
    }

    return true;
  }

  async authenticateUser(email: string): Promise<User> {
    try {
      // Here you would typically authenticate with your backend
      const user: User = {
        id: '123',
        email,
        roles: ['user'],
        permissions: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      this.currentUser = user;
      this.notifySubscribers(user);

      return user;
    } catch (error) {
      throw new Error('Authentication failed');
    }
  }

  async createUser(
    email: string,
    password: string,
    userData: Partial<User>
  ): Promise<User> {
    try {
      // Here you would typically create a user in your backend
      const user: User = {
        id: '123',
        email,
        roles: ['user'],
        permissions: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...userData,
      };

      this.currentUser = user;
      this.notifySubscribers(user);

      return user;
    } catch (error) {
      throw new Error('User creation failed');
    }
  }

  async updateUser(userId: string, userData: Partial<User>): Promise<User> {
    try {
      // Here you would typically update the user in your backend
      const updatedUser: User = {
        ...this.currentUser!,
        ...userData,
        updatedAt: new Date().toISOString(),
      };

      this.currentUser = updatedUser;
      this.notifySubscribers(updatedUser);

      return updatedUser;
    } catch (error) {
      throw new Error('User update failed');
    }
  }

  async revokeSession(): Promise<void> {
    try {
      // Here you would typically revoke the session in your backend
      this.currentUser = null;
      this.notifySubscribers(null);
    } catch (error) {
      throw new Error('Session revocation failed');
    }
  }

  async initiatePasswordReset(email: string): Promise<void> {
    try {
      if (!this.utils.isValidEmail(email)) {
        throw new Error('Invalid email format');
      }

      // Here you would typically initiate password reset in your backend
    } catch (error) {
      throw new Error('Password reset initiation failed');
    }
  }

  async refreshToken(): Promise<void> {
    try {
      // Here you would typically refresh the token with your backend
      if (!this.currentUser) {
        throw new Error('No user to refresh token for');
      }
    } catch (error) {
      throw new Error('Token refresh failed');
    }
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  subscribeToAuthChanges(callback: (user: User | null) => void): () => void {
    this.authStateSubscribers.push(callback);
    callback(this.currentUser);

    return () => {
      const index = this.authStateSubscribers.indexOf(callback);
      if (index > -1) {
        this.authStateSubscribers.splice(index, 1);
      }
    };
  }

  private notifySubscribers(user: User | null): void {
    this.authStateSubscribers.forEach(callback => callback(user));
  }
}
