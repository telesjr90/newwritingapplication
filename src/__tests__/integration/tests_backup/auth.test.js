"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AuthService } from '../../services/auth';
import { monitoring } from '../../services/monitoring';
import { db } from '../../database';

vi.mock('../../services/monitoring');
vi.mock('../../database');

describe('Auth Service Integration', () => {
    let authService;
    const mockUser = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password123!'
    };

    beforeEach(() => {
        vi.clearAllMocks();
        authService = new AuthService();
    });

    afterEach(async () => {
        await db.users.deleteMany({});
    });

    it('registers new user successfully', async () => {
        const result = await authService.register(mockUser);

        expect(result).toEqual(expect.objectContaining({
            username: mockUser.username,
            email: mockUser.email
        }));
        expect(result.password).not.toBe(mockUser.password);
        expect(monitoring.logEvent).toHaveBeenCalledWith('user_registered', expect.any(Object));
    });

    it('prevents duplicate user registration', async () => {
        await authService.register(mockUser);
        await expect(authService.register(mockUser)).rejects.toThrow('User already exists');
    });

    it('authenticates user with valid credentials', async () => {
        await authService.register(mockUser);
        const result = await authService.login({
            username: mockUser.username,
            password: mockUser.password
        });

        expect(result).toEqual(expect.objectContaining({
            token: expect.any(String),
            user: expect.objectContaining({
                username: mockUser.username,
                email: mockUser.email
            })
        }));
        expect(monitoring.logEvent).toHaveBeenCalledWith('user_login_success', expect.any(Object));
    });

    it('rejects invalid credentials', async () => {
        await authService.register(mockUser);
        await expect(authService.login({
            username: mockUser.username,
            password: 'wrongpassword'
        })).rejects.toThrow('Invalid credentials');
        expect(monitoring.logEvent).toHaveBeenCalledWith('user_login_failed', expect.any(Object));
    });

    it('handles password reset request', async () => {
        await authService.register(mockUser);
        const result = await authService.requestPasswordReset(mockUser.email);

        expect(result).toEqual(expect.objectContaining({
            success: true,
            message: expect.any(String)
        }));
        expect(monitoring.logEvent).toHaveBeenCalledWith('password_reset_requested', expect.any(Object));
    });

    it('validates reset token', async () => {
        await authService.register(mockUser);
        const { resetToken } = await authService.requestPasswordReset(mockUser.email);
        const result = await authService.validateResetToken(resetToken);

        expect(result).toBe(true);
    });

    it('resets password with valid token', async () => {
        await authService.register(mockUser);
        const { resetToken } = await authService.requestPasswordReset(mockUser.email);
        const newPassword = 'NewPassword123!';
        
        await authService.resetPassword(resetToken, newPassword);
        
        const loginResult = await authService.login({
            username: mockUser.username,
            password: newPassword
        });

        expect(loginResult).toEqual(expect.objectContaining({
            token: expect.any(String)
        }));
        expect(monitoring.logEvent).toHaveBeenCalledWith('password_reset_success', expect.any(Object));
    });

    it('handles session management', async () => {
        await authService.register(mockUser);
        const { token } = await authService.login({
            username: mockUser.username,
            password: mockUser.password
        });

        const session = await authService.validateSession(token);
        expect(session).toEqual(expect.objectContaining({
            valid: true,
            user: expect.objectContaining({
                username: mockUser.username
            })
        }));
    });

    it('handles logout', async () => {
        await authService.register(mockUser);
        const { token } = await authService.login({
            username: mockUser.username,
            password: mockUser.password
        });

        await authService.logout(token);
        const session = await authService.validateSession(token);
        expect(session.valid).toBe(false);
        expect(monitoring.logEvent).toHaveBeenCalledWith('user_logout', expect.any(Object));
    });

    it('refreshes tokens', async () => {
        await authService.register(mockUser);
        const { token, refreshToken } = await authService.login({
            username: mockUser.username,
            password: mockUser.password
        });

        const newToken = await authService.refreshToken(refreshToken);
        expect(newToken).not.toBe(token);
        expect(await authService.validateSession(newToken)).toEqual(expect.objectContaining({
            valid: true
        }));
    });
});
