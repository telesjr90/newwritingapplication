export type Role = 'admin' | 'user' | 'moderator' | 'guest';

export type Permission =
  | 'read:own'
  | 'read:any'
  | 'write:own'
  | 'write:any'
  | 'delete:own'
  | 'delete:any'
  | 'manage:users'
  | 'manage:roles';

export interface User {
  id: string;
  email: string;
  roles: Role[];
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
  displayName?: string;
  avatar?: string;
  preferences?: UserPreferences;
  metadata?: Record<string, unknown>;
}

export interface UserPreferences {
  theme?: 'light' | 'dark' | 'system';
  notifications?: {
    email?: boolean;
    push?: boolean;
    inApp?: boolean;
  };
  language?: string;
  timezone?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: Error | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData extends LoginCredentials {
  displayName?: string;
  avatar?: string;
  preferences?: UserPreferences;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirmation {
  token: string;
  newPassword: string;
}

export interface TokenPayload {
  userId: string;
  roles: Role[];
  permissions: Permission[];
  exp: number;
  iat: number;
}

export interface AuthError extends Error {
  code?: string;
  details?: Record<string, unknown>;
}
