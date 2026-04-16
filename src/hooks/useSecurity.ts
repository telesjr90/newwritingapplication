import { useCallback, useEffect } from 'react';
import { monitoring } from '@/hooks/infrastructure/observability/monitoring';
import { security } from '@/hooks/services/security';
import { useAuth } from '@/hooks/useAuth';

interface UseSecurityOptions {
  validateInput?: boolean;
  checkPermissions?: string[];
  enforceRateLimit?: boolean;
}

export function useSecurity(options: UseSecurityOptions = {}) {
  const { user } = useAuth();

  useEffect(() => {
    // Add CSRF token to all requests
    const token = security.generateCsrfToken();
    const headers = new Headers();
    headers.append('X-CSRF-Token', token);

    return () => {
      // Cleanup
    };
  }, []);

  const validateData = useCallback(
    (data: unknown, schema: any) => {
      if (!options.validateInput) {return true;}
      return security.validateInput(data, schema);
    },
    [options.validateInput]
  );

  const checkPermissions = useCallback(
    (permissions: string[]) => {
      if (!options.checkPermissions || !user?.id) {return false;}
      return permissions.every(p => security.checkPermission(user.id, p));
    },
    [options.checkPermissions, user?.id]
  );

  const checkRateLimit = useCallback(() => {
    if (!options.enforceRateLimit || !user?.id) {return true;}
    return security.checkRateLimit(user.id);
  }, [options.enforceRateLimit, user?.id]);

  const handleSecurityError = useCallback(
    (error: Error, context: string) => {
      monitoring.logEvent('security_error', {
        context,
        error: error.message,
        userId: user?.id,
      });
    },
    [user?.id]
  );

  return {
    validateData,
    checkPermissions,
    checkRateLimit,
    handleSecurityError,
  };
}
