import { securityMonitoring } from '../../services/securityMonitoring';
import { monitoring } from '../../services/monitoring';
import { vi } from 'vitest';

vi.mock('../../services/monitoring');

describe('SecurityMonitoringService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('logs security events correctly', () => {
    const event = {
      type: 'suspicious_activity',
      severity: 'high' as const,
      details: { ip: '192.168.1.1' },
      timestamp: Date.now()
    };

    securityMonitoring.logSecurityEvent(event);

    expect(monitoring.logEvent).toHaveBeenCalledWith('security_event', {
      ...event,
      environment: expect.any(String)
    });
  });

  it('tracks rate limit violations', () => {
    const ip = '192.168.1.1';
    const endpoint = '/api/test';

    securityMonitoring.trackRateLimitViolation(ip, endpoint);

    expect(monitoring.logEvent).toHaveBeenCalledWith('security_event', {
      type: 'rate_limit_violation',
      severity: 'medium',
      details: { ip, endpoint },
      timestamp: expect.any(Number),
      environment: expect.any(String)
    });
  });

  it('tracks suspicious activities', () => {
    const details = {
      ip: '192.168.1.1',
      action: 'multiple_failed_logins'
    };

    securityMonitoring.trackSuspiciousActivity(details);

    expect(monitoring.logEvent).toHaveBeenCalledWith('security_event', {
      type: 'suspicious_activity',
      severity: 'high',
      details,
      timestamp: expect.any(Number),
      environment: expect.any(String)
    });
  });

  it('tracks authentication failures', () => {
    const details = {
      username: 'test_user',
      ip: '192.168.1.1'
    };

    securityMonitoring.trackAuthFailure(details);

    expect(monitoring.logEvent).toHaveBeenCalledWith('security_event', {
      type: 'auth_failure',
      severity: 'high',
      details,
      timestamp: expect.any(Number),
      environment: expect.any(String)
    });
  });

  it('tracks CSP violations', () => {
    const report = {
      'violated-directive': 'script-src',
      'blocked-uri': 'http://malicious.com'
    };

    securityMonitoring.trackCSPViolation(report);

    expect(monitoring.logEvent).toHaveBeenCalledWith('security_event', {
      type: 'csp_violation',
      severity: 'medium',
      details: report,
      timestamp: expect.any(Number),
      environment: expect.any(String)
    });
  });
}); 