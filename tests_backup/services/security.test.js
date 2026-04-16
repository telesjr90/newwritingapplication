"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { security } from '../../services/security';
import { monitoring } from '../../services/monitoring';
import { z } from 'zod';

// Mock monitoring service
vi.mock('../../services/monitoring');

describe('SecurityService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Reset security service state
        security.updateConfig({
            csrfEnabled: true,
            rateLimitEnabled: true,
            maxRequestsPerMinute: 100,
            securityHeaders: true
        });
    });

    describe('Input Validation', () => {
        const testSchema = z.object({
            name: z.string().min(1),
            age: z.number().min(0)
        });

        it('validates correct input', () => {
            const input = { name: 'Test', age: 25 };
            expect(security.validateInput(input, testSchema)).toBe(true);
            expect(monitoring.logEvent).not.toHaveBeenCalled();
        });

        it('rejects invalid input', () => {
            const input = { name: '', age: -1 };
            expect(security.validateInput(input, testSchema)).toBe(false);
            expect(monitoring.logEvent).toHaveBeenCalledWith('security_validation_failed', expect.any(Object));
        });
    });

    describe('CSRF Protection', () => {
        it('generates and validates CSRF tokens', () => {
            const token = security.generateCsrfToken();
            expect(security.validateCsrfToken(token)).toBe(true);
        });

        it('rejects invalid CSRF tokens', () => {
            expect(security.validateCsrfToken('invalid-token')).toBe(false);
            expect(monitoring.logEvent).toHaveBeenCalledWith('security_csrf_invalid', expect.any(Object));
        });

        it('respects CSRF configuration', () => {
            security.updateConfig({ csrfEnabled: false });
            expect(security.validateCsrfToken('invalid-token')).toBe(true);
        });
    });

    describe('Rate Limiting', () => {
        it('allows requests within rate limit', () => {
            const userId = 'test-user';
            for (let i = 0; i < 100; i++) {
                expect(security.checkRateLimit(userId)).toBe(true);
            }
        });

        it('blocks requests exceeding rate limit', () => {
            const userId = 'test-user';
            for (let i = 0; i < 100; i++) {
                security.checkRateLimit(userId);
            }
            expect(security.checkRateLimit(userId)).toBe(false);
            expect(monitoring.logEvent).toHaveBeenCalledWith('security_rate_limit_exceeded', { userId });
        });

        it('resets rate limit after timeout', () => {
            vi.useFakeTimers();
            const userId = 'test-user';
            // Use up rate limit
            for (let i = 0; i < 100; i++) {
                security.checkRateLimit(userId);
            }
            expect(security.checkRateLimit(userId)).toBe(false);
            // Advance time by 1 minute
            vi.advanceTimersByTime(60000);
            expect(security.checkRateLimit(userId)).toBe(true);
            vi.useRealTimers();
        });
    });

    describe('Security Headers', () => {
        it('returns all security headers when enabled', () => {
            const headers = security.getSecurityHeaders();
            expect(headers).toEqual({
                'Content-Security-Policy': expect.any(String),
                'X-Content-Type-Options': 'nosniff',
                'X-Frame-Options': 'DENY',
                'X-XSS-Protection': '1; mode=block',
                'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
                'Referrer-Policy': 'strict-origin-when-cross-origin'
            });
        });

        it('returns no headers when disabled', () => {
            security.updateConfig({ securityHeaders: false });
            expect(security.getSecurityHeaders()).toEqual({});
        });
    });

    describe('Configuration', () => {
        it('updates configuration', () => {
            security.updateConfig({
                maxRequestsPerMinute: 50,
                csrfEnabled: false
            });
            // Test rate limit with new configuration
            const userId = 'test-user';
            for (let i = 0; i < 50; i++) {
                expect(security.checkRateLimit(userId)).toBe(true);
            }
            expect(security.checkRateLimit(userId)).toBe(false);
            // Test CSRF with new configuration
            expect(security.validateCsrfToken('invalid-token')).toBe(true);
        });
    });
});
