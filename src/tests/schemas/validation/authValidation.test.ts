import {
  loginSchema,
  registerSchema,
  refreshTokenSchema,
  resetPasswordSchema,
  forgotPasswordSchema
} from '../../../schemas/validation/authValidation';
import { validateSuccess, validateError } from '../../helpers/validationHelper';

describe('Auth Validation Schemas', () => {
  describe('loginSchema', () => {
    it('validates valid login data', () => {
      validateSuccess(loginSchema, {
        email: 'test@example.com',
        password: 'Password123!'
      });
    });

    it('requires valid email', () => {
      validateError(
        loginSchema,
        { email: 'invalid-email', password: 'Password123!' },
        'Please enter a valid email address'
      );
    });

    it('requires password', () => {
      validateError(
        loginSchema,
        { email: 'test@example.com' },
        'Password is required'
      );
    });
  });

  describe('registerSchema', () => {
    const validData = {
      email: 'test@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      name: 'Test User'
    };

    it('validates valid registration data', () => {
      validateSuccess(registerSchema, validData);
    });

    it('enforces password requirements', () => {
      const weakPasswords = [
        'short',
        'nouppercase123!',
        'NOLOWERCASE123!',
        'NoSpecialChar123',
        'NoNumber@abc'
      ];

      weakPasswords.forEach(password => {
        validateError(
          registerSchema,
          { ...validData, password, confirmPassword: password },
          'Password must contain'
        );
      });
    });

    it('requires matching passwords', () => {
      validateError(
        registerSchema,
        { ...validData, confirmPassword: 'DifferentPass123!' },
        'Passwords must match'
      );
    });

    it('validates name length', () => {
      validateError(
        registerSchema,
        { ...validData, name: 'A' },
        'Name must be at least 2 characters long'
      );
    });
  });

  describe('resetPasswordSchema', () => {
    const validData = {
      token: 'valid-token',
      password: 'NewPassword123!',
      confirmPassword: 'NewPassword123!'
    };

    it('validates valid reset password data', () => {
      validateSuccess(resetPasswordSchema, validData);
    });

    it('requires token', () => {
      validateError(
        resetPasswordSchema,
        { password: 'NewPassword123!', confirmPassword: 'NewPassword123!' },
        'Reset token is required'
      );
    });

    it('requires matching passwords', () => {
      validateError(
        resetPasswordSchema,
        { ...validData, confirmPassword: 'DifferentPass123!' },
        'Passwords must match'
      );
    });
  });

  describe('forgotPasswordSchema', () => {
    it('validates valid email', () => {
      validateSuccess(forgotPasswordSchema, {
        email: 'test@example.com'
      });
    });

    it('requires valid email format', () => {
      validateError(
        forgotPasswordSchema,
        { email: 'invalid-email' },
        'Please enter a valid email address'
      );
    });
  });
}); 