"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { securityHeaders } from '../../../middleware/security/securityHeaders';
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

describe('Security Headers Middleware', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        // Mock request object
        mockReq = {
            method: 'GET',
            url: '/test'
        };

        // Mock response object
        mockRes = {
            setHeader: vi.fn(),
            removeHeader: vi.fn()
        };

        // Mock next function
        mockNext = vi.fn();

        // Clear all mocks before each test
        vi.clearAllMocks();
    });

    it('sets security headers', () => {
        securityHeaders(mockReq, mockRes, mockNext);

        // Verify all security headers are set
        expect(mockRes.setHeader).toHaveBeenCalledWith('X-Content-Type-Options', 'nosniff');
        expect(mockRes.setHeader).toHaveBeenCalledWith('X-Frame-Options', 'DENY');
        expect(mockRes.setHeader).toHaveBeenCalledWith('X-XSS-Protection', '1; mode=block');
        expect(mockRes.setHeader).toHaveBeenCalledWith('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Security-Policy', expect.any(String));
        expect(mockRes.setHeader).toHaveBeenCalledWith('Referrer-Policy', 'strict-origin-when-cross-origin');

        // Verify next was called
        expect(mockNext).toHaveBeenCalled();
    });

    it('removes X-Powered-By header', () => {
        securityHeaders(mockReq, mockRes, mockNext);
        expect(mockRes.removeHeader).toHaveBeenCalledWith('X-Powered-By');
    });

    it('logs security header metrics', () => {
        securityHeaders(mockReq, mockRes, mockNext);
        expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('security_headers_applied', 1);
    });

    it('handles errors gracefully', () => {
        // Simulate error when setting header
        mockRes.setHeader.mockImplementationOnce(() => {
            throw new Error('Header error');
        });

        securityHeaders(mockReq, mockRes, mockNext);

        // Should still call next and log error
        expect(mockNext).toHaveBeenCalled();
        expect(mockMonitoring.logEvent).toHaveBeenCalledWith('security_headers_error', {
            error: expect.any(String)
        });
    });
});
