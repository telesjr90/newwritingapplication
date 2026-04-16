import { AppError, ErrorContext } from '@/utils/errors/AppError';

export const isNetworkError = (error: unknown): boolean => {
  if (error instanceof TypeError) {
    return error.message.includes('network') || error.message.includes('fetch');
  }
  return false;
};

export const isTimeoutError = (error: unknown): boolean => {
  if (error instanceof Error) {
    return error.message.includes('timeout') || error.message.includes('timed out');
  }
  return false;
};

export const createNetworkError = (
  originalError: Error,
  context?: Omit<ErrorContext, 'code' | 'originalError'>
): AppError => {
  return new AppError('Network request failed', {
    ...context,
    code: 'NETWORK_ERROR',
    originalError,
  });
};

export const createTimeoutError = (
  operation: string,
  context?: Omit<ErrorContext, 'code' | 'originalError'>
): AppError => {
  return new AppError(`Operation timed out: ${operation}`, {
    ...context,
    code: 'TIMEOUT_ERROR',
  });
};

export const createValidationError = (
  message: string,
  context?: Omit<ErrorContext, 'code'>
): AppError => {
  return new AppError(message, {
    ...context,
    code: 'VALIDATION_ERROR',
  });
};

export const createAuthenticationError = (
  message: string,
  context?: Omit<ErrorContext, 'code'>
): AppError => {
  return new AppError(message, {
    ...context,
    code: 'AUTHENTICATION_ERROR',
  });
};

export const createAuthorizationError = (
  message: string,
  context?: Omit<ErrorContext, 'code'>
): AppError => {
  return new AppError(message, {
    ...context,
    code: 'AUTHORIZATION_ERROR',
  });
};

export const createServerError = (
  originalError: Error,
  context?: Omit<ErrorContext, 'code' | 'originalError'>
): AppError => {
  return new AppError('Server error occurred', {
    ...context,
    code: 'SERVER_ERROR',
    originalError,
  });
};

export const createUnknownError = (
  error: unknown,
  context?: Omit<ErrorContext, 'code' | 'originalError'>
): AppError => {
  const originalError = error instanceof Error ? error : new Error(String(error));
  return new AppError('An unexpected error occurred', {
    ...context,
    code: 'UNKNOWN_ERROR',
    originalError,
  });
};

export const getErrorCode = (error: unknown): string => {
  if (error instanceof AppError) {
    return error.code;
  }
  if (isNetworkError(error)) {
    return 'NETWORK_ERROR';
  }
  if (isTimeoutError(error)) {
    return 'TIMEOUT_ERROR';
  }
  return 'UNKNOWN_ERROR';
};

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
};

export const getErrorContext = (error: unknown): ErrorContext | undefined => {
  if (error instanceof AppError) {
    return {
      code: error.code,
      component: error.component,
      action: error.action,
      data: error.data,
      originalError: error.originalError,
    };
  }
  return undefined;
};

export const formatErrorForLogging = (error: unknown): Record<string, unknown> => {
  if (error instanceof AppError) {
    return error.toJSON();
  }

  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  return {
    message: String(error),
  };
}; 
