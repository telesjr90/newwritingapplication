"use strict";
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { csrfProtection, rateLimit, securityHeaders, validateInput, requirePermission } from '../../middleware/security';
import { security } from '../../services/security';
import { monitoring } from '../../services/monitoring';
import { z } from 'zod';

// Mock dependencies
vi.mock('../../services/security');
vi.mock('../../services/monitoring');

describe('Security Middleware', () => {
    let mockReq;
    let mockRes;
    let nextFunction;

    beforeEach(() => {
        mockReq = {
            headers: {},
            body: {},
            path: '/test',
            method: 'POST',
            user: { id: 'test-user' }
        };
        mockRes = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
            setHeader: vi.fn()
        };
        nextFunction = vi.fn();
        vi.clearAllMocks();
    });

    describe('CSRF Protection', () => {
        it('allows requests with valid CSRF token', () => {
            mockReq.headers = { 'x-csrf-token': 'valid-token' };
            security.validateCsrfToken.mockReturnValue(true);
            csrfProtection(mockReq, mockRes, nextFunction);
            expect(nextFunction).toHaveBeenCalled();
            expect(mockRes.status).not.toHaveBeenCalled();
        });

        it('blocks requests with invalid CSRF token', () => {
            mockReq.headers = { 'x-csrf-token': 'invalid-token' };
            security.validateCsrfToken.mockReturnValue(false);
            csrfProtection(mockReq, mockRes, nextFunction);
            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith({ error: 'Invalid CSRF token' });
            expect(monitoring.logEvent).toHaveBeenCalledWith('security_csrf_rejected', expect.any(Object));
        });
    });

    describe('Rate Limiting', () => {
        it('allows requests within rate limit', () => {
            security.checkRateLimit.mockReturnValue(true);
            rateLimit(mockReq, mockRes, nextFunction);
            expect(nextFunction).toHaveBeenCalled();
            expect(mockRes.status).not.toHaveBeenCalled();
        });

        it('blocks requests exceeding rate limit', () => {
            security.checkRateLimit.mockReturnValue(false);
            rateLimit(mockReq, mockRes, nextFunction);
            expect(mockRes.status).toHaveBeenCalledWith(429);
            expect(mockRes.json).toHaveBeenCalledWith({ error: 'Too many requests' });
            expect(monitoring.logEvent).toHaveBeenCalledWith('security_rate_limit_rejected', expect.any(Object));
        });
    });

    describe('Security Headers', () => {
        it('adds security headers to response', () => {
            const mockHeaders = {
                'Content-Security-Policy': 'default-src self',
                'X-Frame-Options': 'DENY'
            };
            security.getSecurityHeaders.mockReturnValue(mockHeaders);
            securityHeaders(mockReq, mockRes, nextFunction);
            expect(mockRes.setHeader).toHaveBeenCalledTimes(2);
            expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Security-Policy', 'default-src self');
            expect(mockRes.setHeader).toHaveBeenCalledWith('X-Frame-Options', 'DENY');
            expect(nextFunction).toHaveBeenCalled();
        });
    });

    describe('Input Validation', () => {
        const schema = z.object({
            name: z.string().min(1)
        });

        it('allows valid input', () => {
            mockReq.body = { name: 'test' };
            security.validateInput.mockReturnValue(true);
            const middleware = validateInput(schema);
            middleware(mockReq, mockRes, nextFunction);
            expect(nextFunction).toHaveBeenCalled();
            expect(mockRes.status).not.toHaveBeenCalled();
        });

        it('blocks invalid input', () => {
            mockReq.body = { name: '' };
            security.validateInput.mockReturnValue(false);
            const middleware = validateInput(schema);
            middleware(mockReq, mockRes, nextFunction);
            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({ error: 'Invalid input' });
            expect(monitoring.logEvent).toHaveBeenCalledWith('security_validation_rejected', expect.any(Object));
        });
    });

    describe('Authorization', () => {
        it('allows requests with valid permissions', () => {
            security.checkPermission.mockReturnValue(true);
            const middleware = requirePermission('test:permission');
            middleware(mockReq, mockRes, nextFunction);
            expect(nextFunction).toHaveBeenCalled();
            expect(mockRes.status).not.toHaveBeenCalled();
        });

        it('blocks requests without required permissions', () => {
            security.checkPermission.mockReturnValue(false);
            const middleware = requirePermission('test:permission');
            middleware(mockReq, mockRes, nextFunction);
            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
            expect(monitoring.logEvent).toHaveBeenCalledWith('security_authorization_rejected', expect.any(Object));
        });
    });
});
