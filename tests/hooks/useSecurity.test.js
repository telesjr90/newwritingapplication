import { act, renderHook } from '../../src/__tests__/utils/test-utils';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
;
import { useSecurity } from '../../hooks/useSecurity';
import { security } from '../../services/security';
import { monitoring } from '../../services/monitoring';
import { useAuth } from '../../hooks/useAuth';

vi.mock('../../services/security');
vi.mock('../../services/monitoring');
vi.mock('../../hooks/useAuth');

describe('useSecurity Hook', () => {
    const mockSchema = { parse: vi.fn() };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('validates input successfully', () => {
        const { result } = renderHook(() => useSecurity());
        const input = { name: 'test', value: 123 };

        mockSchema.parse.mockReturnValueOnce(true);
        security.validateInput.mockReturnValueOnce(true);

        const isValid = result.current.validateInput(input, mockSchema);

        expect(isValid).toBe(true);
        expect(security.validateInput).toHaveBeenCalledWith(input, mockSchema);
        expect(monitoring.logEvent).not.toHaveBeenCalled();
    });

    it('handles validation failure', () => {
        const { result } = renderHook(() => useSecurity());
        const input = { name: 'test', value: -1 };

        mockSchema.parse.mockImplementationOnce(() => {
            throw new Error('Validation failed');
        });

        const isValid = result.current.validateInput(input, mockSchema);

        expect(isValid).toBe(false);
        expect(monitoring.logEvent).toHaveBeenCalledWith('security_validation_failed', expect.any(Object));
    });

    it('generates and validates CSRF tokens', () => {
        const { result } = renderHook(() => useSecurity());
        const mockToken = 'csrf-token';

        security.generateCsrfToken.mockReturnValueOnce(mockToken);
        security.validateCsrfToken.mockReturnValueOnce(true);

        const token = result.current.generateCsrfToken();
        const isValid = result.current.validateCsrfToken(token);

        expect(token).toBe(mockToken);
        expect(isValid).toBe(true);
        expect(security.generateCsrfToken).toHaveBeenCalled();
        expect(security.validateCsrfToken).toHaveBeenCalledWith(mockToken);
    });

    it('checks rate limits', () => {
        const { result } = renderHook(() => useSecurity());
        const userId = 'test-user';

        security.checkRateLimit.mockReturnValueOnce(true);

        const isAllowed = result.current.checkRateLimit(userId);

        expect(isAllowed).toBe(true);
        expect(security.checkRateLimit).toHaveBeenCalledWith(userId);
    });

    it('applies security headers', () => {
        const { result } = renderHook(() => useSecurity());
        const mockHeaders = {
            'Content-Security-Policy': 'default-src \'self\'',
            'X-Frame-Options': 'DENY'
        };

        security.getSecurityHeaders.mockReturnValueOnce(mockHeaders);

        const headers = result.current.getSecurityHeaders();

        expect(headers).toEqual(mockHeaders);
        expect(security.getSecurityHeaders).toHaveBeenCalled();
    });

    it('updates security configuration', () => {
        const { result } = renderHook(() => useSecurity());
        const config = {
            csrfEnabled: true,
            rateLimitEnabled: true,
            maxRequestsPerMinute: 100
        };

        act(() => {
            result.current.updateConfig(config);
        });

        expect(security.updateConfig).toHaveBeenCalledWith(config);
    });

    it('integrates with auth service', () => {
        const mockUser = { id: 'user123', roles: ['user'] };
        useAuth.mockReturnValue({ user: mockUser });

        const { result } = renderHook(() => useSecurity());

        security.checkRateLimit.mockReturnValueOnce(true);

        const isAllowed = result.current.checkRateLimit(mockUser.id);

        expect(isAllowed).toBe(true);
        expect(security.checkRateLimit).toHaveBeenCalledWith(mockUser.id);
    });

    it('handles security events', () => {
        const { result } = renderHook(() => useSecurity());
        const event = {
            type: 'security_violation',
            details: { reason: 'rate_limit_exceeded' }
        };

        act(() => {
            result.current.logSecurityEvent(event);
        });

        expect(monitoring.logEvent).toHaveBeenCalledWith('security_event', event);
    });
});
