"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { authValidation } from '../../../middleware/validation/authValidation';
import { monitoring } from '../../../services/monitoring';

// Mock monitoring service
const mockMonitoring = {
    logMetrics: vi.fn(),
    logEvent: vi.fn(),
    getMetrics: vi.fn()
};

vi.mock('../../../services/monitoring', () => ({
    monitoring: mockMonitoring
}));

describe('Auth Validation', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        mockReq = {
            body: {
                username: 'testuser',
                password: 'Password123!',
                email: 'test@example.com'
            }
        };

        mockRes = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn()
        };

        mockNext = vi.fn();

        vi.clearAllMocks();
    });

    it('validates valid registration data', () => {
        authValidation.validateRegistration(mockReq, mockRes, mockNext);
        expect(mockNext).toHaveBeenCalled();
    });

    it('rejects invalid email format', () => {
        mockReq.body.email = 'invalid-email';
        authValidation.validateRegistration(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
            error: expect.stringContaining('email')
        }));
    });

    it('validates password strength', () => {
        mockReq.body.password = 'weak';
        authValidation.validateRegistration(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
            error: expect.stringContaining('password')
        }));
    });

    it('validates username length', () => {
        mockReq.body.username = 'a';
        authValidation.validateRegistration(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
            error: expect.stringContaining('username')
        }));
    });

    it('validates login credentials', () => {
        mockReq.body = {
            username: 'testuser',
            password: 'Password123!'
        };

        authValidation.validateLogin(mockReq, mockRes, mockNext);
        expect(mockNext).toHaveBeenCalled();
    });

    it('requires both username and password for login', () => {
        mockReq.body = {
            username: 'testuser'
        };

        authValidation.validateLogin(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
            error: expect.stringContaining('password')
        }));
    });

    it('validates password reset request', () => {
        mockReq.body = {
            email: 'test@example.com'
        };

        authValidation.validatePasswordReset(mockReq, mockRes, mockNext);
        expect(mockNext).toHaveBeenCalled();
    });

    it('validates password update', () => {
        mockReq.body = {
            currentPassword: 'OldPassword123!',
            newPassword: 'NewPassword123!',
            confirmPassword: 'NewPassword123!'
        };

        authValidation.validatePasswordUpdate(mockReq, mockRes, mockNext);
        expect(mockNext).toHaveBeenCalled();
    });

    it('ensures new password matches confirmation', () => {
        mockReq.body = {
            currentPassword: 'OldPassword123!',
            newPassword: 'NewPassword123!',
            confirmPassword: 'DifferentPassword123!'
        };

        authValidation.validatePasswordUpdate(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
            error: expect.stringContaining('match')
        }));
    });

    it('logs validation failures', () => {
        mockReq.body.email = 'invalid-email';
        authValidation.validateRegistration(mockReq, mockRes, mockNext);

        expect(mockMonitoring.logEvent).toHaveBeenCalledWith('auth_validation_error', expect.any(Object));
    });
});
