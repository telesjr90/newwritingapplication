import { useCallback } from 'react';
import { useMonitoring } from '@/hooks/providers/MonitoringProvider';
import { AppError, ErrorContext } from '@/hooks/errors/AppError';
import { ERROR_CODES, ERROR_MESSAGES, ERROR_SEVERITIES } from '@/hooks/constants/errors';
import { formatErrorForLogging, getErrorCode, getErrorMessage } from '@/hooks/utils/errorUtils';

interface UseErrorOptions {
  component?: string;
  action?: string;
}

interface ErrorHandler {
  handleError: (error: unknown, context?: Omit<ErrorContext, 'component' | 'action'>) => void;
  reportError: (error: unknown, context?: Omit<ErrorContext, 'component' | 'action'>) => void;
  clearError: () => void;
  createError: (message: string, code?: keyof typeof ERROR_CODES) => AppError;
}

export const useError = (options: UseErrorOptions = {}): ErrorHandler => {
  const { reportError: reportToMonitoring } = useMonitoring();

  const handleError = useCallback(
    (error: unknown, context?: Omit<ErrorContext, 'component' | 'action'>) => {
      const errorCode = getErrorCode(error);
      const errorMessage = getErrorMessage(error);

      // Create AppError if not already one
      const appError = error instanceof AppError
        ? error
        : new AppError(errorMessage, {
            ...context,
            code: errorCode,
            component: options.component,
            action: options.action,
          });

      // Report to monitoring service
      reportToMonitoring(appError, {
        ...context,
        component: options.component,
        action: options.action,
      });

      // Log error details
      console.error(
        'Error in component:',
        options.component,
        'during action:',
        options.action,
        formatErrorForLogging(appError)
      );

      return appError;
    },
    [options.component, options.action, reportToMonitoring]
  );

  const reportError = useCallback(
    (error: unknown, context?: Omit<ErrorContext, 'component' | 'action'>) => {
      const appError = error instanceof AppError
        ? error
        : new AppError(getErrorMessage(error), {
            ...context,
            code: getErrorCode(error),
            component: options.component,
            action: options.action,
          });

      reportToMonitoring(appError, {
        ...context,
        component: options.component,
        action: options.action,
      });
    },
    [options.component, options.action, reportToMonitoring]
  );

  const clearError = useCallback(() => {
    // This could be extended to clear error state if needed
  }, []);

  const createError = useCallback(
    (message: string, code: keyof typeof ERROR_CODES = 'UNKNOWN_ERROR') => {
      return new AppError(message || ERROR_MESSAGES[code], {
        code,
        component: options.component,
        action: options.action,
      });
    },
    [options.component, options.action]
  );

  return {
    handleError,
    reportError,
    clearError,
    createError,
  };
}; 
