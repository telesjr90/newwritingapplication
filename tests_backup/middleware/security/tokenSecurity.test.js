"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { tokenSecurity } from '../../../middleware/security/tokenSecurity';
import { monitoring } from '../../../services/monitoring';

// Mock monitoring service
vi.mock('../../../services/monitoring');

describe('Token Security Middleware', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        // Mock request object
        mockReq = {
            headers: {
                authorization: 'Bearer valid-token'
            },
            cookies: {
                refreshToken: 'valid-refresh-token'
            }
        };

        // Mock response object
        mockRes = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
            cookie: vi.fn()
        };

        // Mock next function
        mockNext = vi.fn();

        // Clear all mocks before each test
        vi.clearAllMocks();
    });

    it('validates valid access token', () => {
        tokenSecurity(mockReq, mockRes, mockNext);
        expect(mockNext).toHaveBeenCalled();
        expect(monitoring.logEvent).toHaveBeenCalledWith('token_validation_success', {
            type: 'access_token'
        });
    });

    it('rejects invalid access token', () => {
        mockReq.headers.authorization = 'Bearer invalid-token';
        tokenSecurity(mockReq, mockRes, mockNext);
        expect(mockRes.status).toHaveBeenCalledWith(401);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: 'Invalid access token'
        });
        expect(monitoring.logEvent).toHaveBeenCalledWith('token_validation_failure', {
            type: 'access_token',
            reason: 'invalid'
        });
    });

    it('handles missing access token', () => {
        delete mockReq.headers.authorization;
        tokenSecurity(mockReq, mockRes, mockNext);
        expect(mockRes.status).toHaveBeenCalledWith(401);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: 'Access token required'
        });
        expect(monitoring.logEvent).toHaveBeenCalledWith('token_validation_failure', {
            type: 'access_token',
            reason: 'missing'
        });
    });

    it('validates refresh token', () => {
        mockReq.path = '/api/auth/refresh';
        tokenSecurity(mockReq, mockRes, mockNext);
        expect(mockNext).toHaveBeenCalled();
        expect(monitoring.logEvent).toHaveBeenCalledWith('token_validation_success', {
            type: 'refresh_token'
        });
    });

    it('rejects invalid refresh token', () => {
        mockReq.path = '/api/auth/refresh';
        mockReq.cookies.refreshToken = 'invalid-refresh-token';
        tokenSecurity(mockReq, mockRes, mockNext);
        expect(mockRes.status).toHaveBeenCalledWith(401);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: 'Invalid refresh token'
        });
        expect(monitoring.logEvent).toHaveBeenCalledWith('token_validation_failure', {
            type: 'refresh_token',
            reason: 'invalid'
        });
    });

    it('handles missing refresh token', () => {
        mockReq.path = '/api/auth/refresh';
        delete mockReq.cookies.refreshToken;
        tokenSecurity(mockReq, mockRes, mockNext);
        expect(mockRes.status).toHaveBeenCalledWith(401);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: 'Refresh token required'
        });
        expect(monitoring.logEvent).toHaveBeenCalledWith('token_validation_failure', {
            type: 'refresh_token',
            reason: 'missing'
        });
    });

    it('handles token expiration', () => {
        mockReq.headers.authorization = 'Bearer expired-token';
        tokenSecurity(mockReq, mockRes, mockNext);
        expect(mockRes.status).toHaveBeenCalledWith(401);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: 'Token expired'
        });
        expect(monitoring.logEvent).toHaveBeenCalledWith('token_validation_failure', {
            type: 'access_token',
            reason: 'expired'
        });
    });

    it('handles malformed tokens', () => {
        mockReq.headers.authorization = 'Bearer malformed.token.here';
        tokenSecurity(mockReq, mockRes, mockNext);
        expect(mockRes.status).toHaveBeenCalledWith(401);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: 'Invalid token format'
        });
        expect(monitoring.logEvent).toHaveBeenCalledWith('token_validation_failure', {
            type: 'access_token',
            reason: 'malformed'
        });
    });
});
