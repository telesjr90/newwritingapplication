export class AuthUtils {
  private readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  private readonly PASSWORD_MIN_LENGTH = 8;
  private readonly PASSWORD_REQUIREMENTS = {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
  };

  private readonly COMMON_PASSWORDS = [
    'password',
    '123456',
    'qwerty',
    'admin',
    'letmein',
    'welcome',
  ];

  isValidEmail(email: string): boolean {
    return this.EMAIL_REGEX.test(email);
  }

  isValidPassword(password: string): boolean {
    if (password.length < this.PASSWORD_MIN_LENGTH) {
      return false;
    }

    if (
      this.PASSWORD_REQUIREMENTS.requireUppercase &&
      !/[A-Z]/.test(password)
    ) {
      return false;
    }

    if (
      this.PASSWORD_REQUIREMENTS.requireLowercase &&
      !/[a-z]/.test(password)
    ) {
      return false;
    }

    if (this.PASSWORD_REQUIREMENTS.requireNumbers && !/\d/.test(password)) {
      return false;
    }

    if (
      this.PASSWORD_REQUIREMENTS.requireSpecialChars &&
      !/[!@#$%^&*(),.?":{}|<>]/.test(password)
    ) {
      return false;
    }

    return true;
  }

  isCommonPassword(password: string): boolean {
    return this.COMMON_PASSWORDS.includes(password.toLowerCase());
  }

  generatePasswordHash(password: string): string {
    // In a real implementation, you would use a proper hashing library
    return `hashed_${password}`;
  }

  validatePasswordHash(password: string, hash: string): boolean {
    // In a real implementation, you would use a proper hashing library
    return hash === `hashed_${password}`;
  }

  generateToken(userId: string): string {
    // In a real implementation, you would use a proper JWT library
    return `token_${userId}_${Date.now()}`;
  }

  validateToken(token: string): boolean {
    // In a real implementation, you would use a proper JWT library
    return token.startsWith('token_');
  }

  generateResetToken(): string {
    // In a real implementation, you would use a secure random token generator
    return `reset_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  }

  sanitizeInput(input: string): string {
    // Basic input sanitization
    return input.trim().replace(/[<>]/g, '');
  }
}
