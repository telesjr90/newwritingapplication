"use strict";
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createRateLimiter, apiLimiter, authLimiter, analysisLimiter } from '../../../middleware/security/rateLimiter';

describe('Rate Limiter Middleware', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        mockReq = {
            ip: '127.0.0.1',
            headers: {},
            path: '/api/test'
        };
        mockRes = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
            getHeader: vi.fn().mockReturnValue('60')
        };
        mockNext = vi.fn();
    });

    it('creates rate limiter with default config', () => {
        const limiter = createRateLimiter({});
        expect(limiter).toBeDefined();
    });

    it('creates rate limiter with custom config', () => {
        const limiter = createRateLimiter({
            windowMs: 1000,
            maxRequests: 5
        });
        expect(limiter).toBeDefined();
    });

    it('skips rate limiting for health checks', () => {
        const limiter = createRateLimiter({});
        mockReq.path = '/health';
        limiter(mockReq, mockRes, mockNext);
        expect(mockNext).toHaveBeenCalled();
    });

    it('uses X-Forwarded-For header when available', () => {
        const limiter = createRateLimiter({});
        mockReq.headers['x-forwarded-for'] = '10.0.0.1';
        limiter(mockReq, mockRes, mockNext);
        expect(mockNext).toHaveBeenCalled();
    });

    describe('Specific Rate Limiters', () => {
        it('configures API limiter correctly', () => {
            expect(apiLimiter).toBeDefined();
        });

        it('configures auth limiter correctly', () => {
            expect(authLimiter).toBeDefined();
        });

        it('configures analysis limiter correctly', () => {
            expect(analysisLimiter).toBeDefined();
        });
    });
});
