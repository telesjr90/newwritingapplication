"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { auth } from '../../services/auth';
import { monitoring } from '../../services/monitoring';
import jwtDecode from 'jwt-decode';

vi.mock('jwt-decode');

describe('Auth Service', () => {
    const mockToken = 'mock.jwt.token';
    const mockDecodedToken = {
        sub: 'user123',
        exp: Math.floor(Date.now() / 1000) + 3600,
        roles: ['user'],
        permissions: ['read']
    };

    global.fetch = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        jwtDecode.mockReturnValue(mockDecodedToken);
    });

    describe('login', () => {
        it('handles successful login', async () => {
            const mockResponse = {
                ok: true,
                json: () => Promise.resolve({ token: mockToken })
            };
            global.fetch.mockResolvedValueOnce(mockResponse);

            const credentials = { username: 'test', password: 'password' };
            const result = await auth.login(credentials);

            expect(result.token).toBe(mockToken);
            expect(result.user).toEqual({
                id: mockDecodedToken.sub,
                roles: mockDecodedToken.roles,
                permissions: mockDecodedToken.permissions
            });
        });

        it('handles login failure', async () => {
            const mockResponse = {
                ok: false,
                status: 401,
                json: () => Promise.resolve({ error: 'Invalid credentials' })
            };
            global.fetch.mockResolvedValueOnce(mockResponse);

            const credentials = { username: 'test', password: 'wrong' };
            await expect(auth.login(credentials)).rejects.toThrow('Invalid credentials');
        });
    });

    describe('validateToken', () => {
        it('validates valid token', () => {
            const result = auth.validateToken(mockToken);
            expect(result).toBe(true);
        });

        it('rejects expired token', () => {
            const expiredToken = 'expired.token';
            jwtDecode.mockReturnValueOnce({
                ...mockDecodedToken,
                exp: Math.floor(Date.now() / 1000) - 3600
            });

            const result = auth.validateToken(expiredToken);
            expect(result).toBe(false);
        });

        it('rejects malformed token', () => {
            jwtDecode.mockImplementationOnce(() => {
                throw new Error('Invalid token');
            });

            const result = auth.validateToken('malformed.token');
            expect(result).toBe(false);
        });
    });

    describe('refreshToken', () => {
        it('refreshes token successfully', async () => {
            const newToken = 'new.jwt.token';
            const mockResponse = {
                ok: true,
                json: () => Promise.resolve({ token: newToken })
            };
            global.fetch.mockResolvedValueOnce(mockResponse);

            const result = await auth.refreshToken(mockToken);
            expect(result).toBe(newToken);
        });

        it('handles refresh failure', async () => {
            const mockResponse = {
                ok: false,
                status: 401,
                json: () => Promise.resolve({ error: 'Invalid refresh token' })
            };
            global.fetch.mockResolvedValueOnce(mockResponse);

            await expect(auth.refreshToken(mockToken)).rejects.toThrow('Invalid refresh token');
        });
    });

    describe('logout', () => {
        it('performs logout successfully', async () => {
            const mockResponse = {
                ok: true,
                json: () => Promise.resolve({ success: true })
            };
            global.fetch.mockResolvedValueOnce(mockResponse);

            await auth.logout();
            expect(global.fetch).toHaveBeenCalledWith('/api/auth/logout', expect.any(Object));
        });

        it('handles logout failure gracefully', async () => {
            const mockResponse = {
                ok: false,
                status: 500,
                json: () => Promise.resolve({ error: 'Server error' })
            };
            global.fetch.mockResolvedValueOnce(mockResponse);

            await expect(auth.logout()).rejects.toThrow('Server error');
        });
    });

    describe('checkPermission', () => {
        it('checks permission successfully', () => {
            const result = auth.checkPermission(mockToken, 'read');
            expect(result).toBe(true);
        });

        it('rejects unauthorized permission', () => {
            const result = auth.checkPermission(mockToken, 'admin');
            expect(result).toBe(false);
        });

        it('handles invalid token', () => {
            jwtDecode.mockImplementationOnce(() => {
                throw new Error('Invalid token');
            });

            const result = auth.checkPermission('invalid.token', 'read');
            expect(result).toBe(false);
        });
    });
});
