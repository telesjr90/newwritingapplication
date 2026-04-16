import { useAuth } from '../../hooks/useAuth';
import { useSecurity } from '../../hooks/useSecurity';
import { monitoring } from '../../services/monitoring';
import { security } from '../../services/security';
import { renderHook } from '../utils';

// Mock dependencies
jest.mock('../../services/security');
jest.mock('../../services/monitoring');
jest.mock('../../hooks/useAuth');

describe('useSecurity', () => {
  const mockUser = { id: 'test-user' };
  const mockSchema = { parse: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.Mock).mockReturnValue({ user: mockUser });
  });

  it('generates and sets CSRF token on mount', () => {
    const mockToken = 'test-token';
    (security.generateCsrfToken as jest.Mock).mockReturnValue(mockToken);

    renderHook(() => useSecurity());

    expect(security.generateCsrfToken).toHaveBeenCalled();
  });

  describe('validateData', () => {
    it('validates data when enabled', () => {
      (security.validateInput as jest.Mock).mockReturnValue(true);
      const { result } = renderHook(() => useSecurity({ validateInput: true }));

      const isValid = result.current.validateData({ test: true }, mockSchema);

      expect(isValid).toBe(true);
      expect(security.validateInput).toHaveBeenCalledWith(
        { test: true },
        mockSchema
      );
    });

    it('skips validation when disabled', () => {
      const { result } = renderHook(() =>
        useSecurity({ validateInput: false })
      );

      const isValid = result.current.validateData({ test: true }, mockSchema);

      expect(isValid).toBe(true);
      expect(security.validateInput).not.toHaveBeenCalled();
    });
  });

  describe('checkPermissions', () => {
    it('checks permissions when enabled', () => {
      (security.checkPermission as jest.Mock).mockReturnValue(true);
      const { result } = renderHook(() =>
        useSecurity({ checkPermissions: ['test:permission'] })
      );

      const hasPermission = result.current.checkPermissions([
        'test:permission',
      ]);

      expect(hasPermission).toBe(true);
      expect(security.checkPermission).toHaveBeenCalledWith(
        'test-user',
        'test:permission'
      );
    });

    it('returns false when no user', () => {
      (useAuth as jest.Mock).mockReturnValue({ user: null });
      const { result } = renderHook(() =>
        useSecurity({ checkPermissions: ['test:permission'] })
      );

      const hasPermission = result.current.checkPermissions([
        'test:permission',
      ]);

      expect(hasPermission).toBe(false);
      expect(security.checkPermission).not.toHaveBeenCalled();
    });
  });

  describe('checkRateLimit', () => {
    it('checks rate limit when enabled', () => {
      (security.checkRateLimit as jest.Mock).mockReturnValue(true);
      const { result } = renderHook(() =>
        useSecurity({ enforceRateLimit: true })
      );

      const isAllowed = result.current.checkRateLimit();

      expect(isAllowed).toBe(true);
      expect(security.checkRateLimit).toHaveBeenCalledWith('test-user');
    });

    it('returns true when disabled', () => {
      const { result } = renderHook(() =>
        useSecurity({ enforceRateLimit: false })
      );

      const isAllowed = result.current.checkRateLimit();

      expect(isAllowed).toBe(true);
      expect(security.checkRateLimit).not.toHaveBeenCalled();
    });
  });

  describe('handleSecurityError', () => {
    it('logs security errors with context', () => {
      const { result } = renderHook(() => useSecurity());
      const error = new Error('Security error');

      result.current.handleSecurityError(error, 'test-context');

      expect(monitoring.logEvent).toHaveBeenCalledWith('security_error', {
        context: 'test-context',
        error: 'Security error',
        userId: 'test-user',
      });
    });
  });
});
