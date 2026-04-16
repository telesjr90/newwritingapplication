"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { securityMonitoring } from '../../services/securityMonitoring';
import { monitoring } from '../../services/monitoring';

vi.mock('../../services/monitoring');

describe('SecurityMonitoringService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('logs security events', () => {
        const event = {
            type: 'test_event',
            severity: 'medium',
            details: { test: true },
            timestamp: Date.now()
        };

        securityMonitoring.logSecurityEvent(event);

        expect(monitoring.logEvent).toHaveBeenCalledWith('security_event', {
            ...event,
            environment: process.env.NODE_ENV
        });
    });

    it('tracks rate limit violations', () => {
        const ip = '127.0.0.1';
        const endpoint = '/api/test';

        securityMonitoring.trackRateLimitViolation(ip, endpoint);

        expect(monitoring.logEvent).toHaveBeenCalledWith('security_event', {
            type: 'rate_limit_violation',
            severity: 'medium',
            details: { ip, endpoint },
            timestamp: expect.any(Number),
            environment: process.env.NODE_ENV
        });
    });

    it('tracks authentication failures', () => {
        const details = {
            userId: '123',
            reason: 'invalid_password'
        };

        securityMonitoring.trackAuthFailure(details);

        expect(monitoring.logEvent).toHaveBeenCalledWith('security_event', {
            type: 'auth_failure',
            severity: 'high',
            details,
            timestamp: expect.any(Number),
            environment: process.env.NODE_ENV
        });
    });

    it('handles potential attacks', () => {
        // Trigger multiple violations
        for (let i = 0; i < 11; i++) {
            securityMonitoring.trackAuthFailure({
                userId: '123',
                reason: 'invalid_password'
            });
        }

        expect(monitoring.logAlert).toHaveBeenCalledWith('potential_attack', {
            type: 'auth_failure',
            severity: 'high',
            details: expect.any(Object),
            timestamp: expect.any(Number),
            violationCount: 11
        });
    });

    it('tracks CSP violations', () => {
        const report = {
            'document-uri': 'http://example.com',
            'violated-directive': 'script-src',
            'blocked-uri': 'http://evil.com'
        };

        securityMonitoring.trackCSPViolation(report);

        expect(monitoring.logEvent).toHaveBeenCalledWith('security_event', {
            type: 'csp_violation',
            severity: 'medium',
            details: report,
            timestamp: expect.any(Number),
            environment: process.env.NODE_ENV
        });
    });
});
