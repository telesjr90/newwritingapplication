"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SecurityService } from '../../services/security';
import { monitoring } from '../../services/monitoring';
import { db } from '../../database';

vi.mock('../../services/monitoring');
vi.mock('../../database');

describe('Security Service Integration', () => {
    let securityService;
    const testUser = {
        id: 'user123',
        role: 'user',
        permissions: ['read', 'write']
    };

    beforeEach(() => {
        vi.clearAllMocks();
        securityService = new SecurityService();
    });

    it('validates authentication tokens', async () => {
        const token = await securityService.generateToken(testUser);
        const validation = await securityService.validateToken(token);

        expect(validation.valid).toBe(true);
        expect(validation.user).toEqual(expect.objectContaining(testUser));
    });

    it('detects invalid tokens', async () => {
        const invalidToken = 'invalid-token';
        const validation = await securityService.validateToken(invalidToken);

        expect(validation.valid).toBe(false);
        expect(monitoring.logEvent).toHaveBeenCalledWith('invalid_token_attempt', expect.any(Object));
    });

    it('enforces rate limiting', async () => {
        const ip = '127.0.0.1';
        const endpoint = '/api/test';

        // Simulate multiple requests
        for (let i = 0; i < 5; i++) {
            await securityService.checkRateLimit(ip, endpoint);
        }

        await expect(securityService.checkRateLimit(ip, endpoint))
            .rejects.toThrow('Rate limit exceeded');
        expect(monitoring.logEvent).toHaveBeenCalledWith('rate_limit_exceeded', expect.any(Object));
    });

    it('validates request signatures', async () => {
        const payload = { data: 'test' };
        const signature = await securityService.signRequest(payload);
        const validation = await securityService.validateSignature(payload, signature);

        expect(validation).toBe(true);
    });

    it('detects tampered requests', async () => {
        const payload = { data: 'test' };
        const signature = await securityService.signRequest(payload);
        payload.data = 'tampered';

        const validation = await securityService.validateSignature(payload, signature);
        expect(validation).toBe(false);
        expect(monitoring.logEvent).toHaveBeenCalledWith('signature_validation_failed', expect.any(Object));
    });

    it('manages user permissions', async () => {
        await securityService.grantPermission(testUser.id, 'delete');
        const permissions = await securityService.getUserPermissions(testUser.id);

        expect(permissions).toContain('delete');
        expect(monitoring.logEvent).toHaveBeenCalledWith('permission_granted', expect.any(Object));
    });

    it('enforces access control', async () => {
        const resource = 'sensitive-data';
        const permission = 'read';

        const hasAccess = await securityService.checkAccess(testUser.id, resource, permission);
        expect(hasAccess).toBe(true);

        await securityService.revokePermission(testUser.id, permission);
        const noAccess = await securityService.checkAccess(testUser.id, resource, permission);
        expect(noAccess).toBe(false);
    });

    it('tracks security events', async () => {
        const event = {
            type: 'login_attempt',
            userId: testUser.id,
            success: true,
            metadata: {
                ip: '127.0.0.1',
                userAgent: 'test-agent'
            }
        };

        await securityService.trackSecurityEvent(event);

        expect(db.securityEvents.insertOne).toHaveBeenCalledWith(expect.objectContaining({
            ...event,
            timestamp: expect.any(Date)
        }));
    });

    it('detects suspicious activities', async () => {
        const activities = [
            { type: 'login_failure', userId: testUser.id },
            { type: 'login_failure', userId: testUser.id },
            { type: 'login_failure', userId: testUser.id }
        ];

        for (const activity of activities) {
            await securityService.trackSecurityEvent(activity);
        }

        const threats = await securityService.detectThreats(testUser.id);
        expect(threats).toContainEqual(expect.objectContaining({
            type: 'multiple_login_failures',
            severity: 'high'
        }));
    });

    it('manages security policies', async () => {
        const policy = {
            name: 'password_policy',
            rules: {
                minLength: 8,
                requireSpecialChars: true
            }
        };

        await securityService.setPolicy(policy);
        const savedPolicy = await securityService.getPolicy(policy.name);

        expect(savedPolicy).toEqual(policy);
    });

    it('validates against security policies', async () => {
        const policy = await securityService.getPolicy('password_policy');
        const password = 'weak';

        const validation = await securityService.validateAgainstPolicy('password_policy', password);
        expect(validation.valid).toBe(false);
        expect(validation.violations).toContain('minLength');
    });

    it('handles security audit logs', async () => {
        const auditEvent = {
            action: 'data_access',
            userId: testUser.id,
            resource: 'customer_data',
            details: {
                recordsAccessed: 5,
                purpose: 'customer_support'
            }
        };

        await securityService.logAuditEvent(auditEvent);

        expect(db.auditLogs.insertOne).toHaveBeenCalledWith(expect.objectContaining({
            ...auditEvent,
            timestamp: expect.any(Date)
        }));
    });

    it('manages security sessions', async () => {
        const session = await securityService.createSession(testUser.id);
        expect(session.active).toBe(true);

        await securityService.terminateSession(session.id);
        const terminated = await securityService.getSession(session.id);
        expect(terminated.active).toBe(false);
    });
});
