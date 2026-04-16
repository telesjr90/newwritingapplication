import { User } from '@/features/auth/services/types';
import { RBACService } from '@/features/auth/services/RBACService';
import { SecurityService } from '@/features/auth/services/SecurityService';

export class AuthService {
  private securityService: SecurityService;
  private rbacService: RBACService;

  constructor() {
    this.securityService = new SecurityService();
    this.rbacService = new RBACService();
  }

  async login(email: string, password: string): Promise<void> {
    try {
      await this.securityService.validateCredentials(email, password);
      const user = await this.securityService.authenticateUser(email);
      await this.rbacService.loadUserPermissions(user.id);
    } catch (error) {
      throw new Error('Authentication failed');
    }
  }

  async logout(): Promise<void> {
    try {
      await this.securityService.revokeSession();
      await this.rbacService.clearPermissions();
    } catch (error) {
      throw new Error('Logout failed');
    }
  }

  async signup(
    email: string,
    password: string,
    userData: Partial<User>
  ): Promise<void> {
    try {
      await this.securityService.validatePassword(password);
      const user = await this.securityService.createUser(
        email,
        password,
        userData
      );
      await this.rbacService.assignDefaultRole(user.id);
    } catch (error) {
      throw new Error('Signup failed');
    }
  }

  async resetPassword(email: string): Promise<void> {
    try {
      await this.securityService.initiatePasswordReset(email);
    } catch (error) {
      throw new Error('Password reset failed');
    }
  }

  async updateProfile(userData: Partial<User>): Promise<void> {
    try {
      const currentUser = await this.securityService.getCurrentUser();
      if (!currentUser) {
        throw new Error('No authenticated user');
      }
      await this.securityService.updateUser(currentUser.id, userData);
    } catch (error) {
      throw new Error('Profile update failed');
    }
  }

  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    return this.securityService.subscribeToAuthChanges(callback);
  }

  async checkPermission(permission: string): Promise<boolean> {
    return this.rbacService.checkPermission(permission);
  }

  async hasRole(role: string): Promise<boolean> {
    return this.rbacService.hasRole(role);
  }

  async getCurrentUser(): Promise<User | null> {
    return this.securityService.getCurrentUser();
  }

  async refreshSession(): Promise<void> {
    try {
      await this.securityService.refreshToken();
      const user = await this.getCurrentUser();
      if (user) {
        await this.rbacService.loadUserPermissions(user.id);
      }
    } catch (error) {
      throw new Error('Session refresh failed');
    }
  }
}
