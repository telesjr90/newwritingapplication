import { ValidationError } from '@/utils/validation/types/validation/errors';
import { ValidationDetail } from '@/utils/validation/types/validation/joi';
import { ERROR_CODES } from '@/utils/validation/constants/validation/errorCodes';
import { formatErrorMessage } from '@/utils/validation/constants/validation/errorMessages';
import {
  ValidationErrorCode,
  ErrorVariant,
  AuthErrorCode,
  AuthErrorVariant,
  DomainErrorVariant
} from '@/utils/validation/types/validation/errorTypes';

export function createValidationError(
  code: ValidationErrorCode,
  details?: ValidationDetail[],
  params?: Record<string, string | number>
): ValidationError {
  const message = formatErrorMessage(code, 'default', params);
  return new ValidationError(message, { code, details });
}

export function createFieldValidationError(
  field: string,
  code: ValidationErrorCode,
  params?: Record<string, string | number>
): ValidationError {
  const message = formatErrorMessage(code, 'field', { field, ...params });
  const details: ValidationDetail[] = [{
    path: [field],
    message,
    type: code.toLowerCase()
  }];
  return new ValidationError(message, { code, details });
}

export function createDomainValidationError(
  type: DomainErrorVariant,
  params?: Record<string, string | number>
): ValidationError {
  const message = formatErrorMessage('INVALID_DOMAIN', type, params);
  return new ValidationError(message, { code: 'INVALID_DOMAIN' });
}

export function createMetricsValidationError(
  metric: string,
  min: number,
  max: number
): ValidationError {
  const message = formatErrorMessage('INVALID_METRICS', 'range', { metric, min, max });
  return new ValidationError(message, { code: 'INVALID_METRICS' });
}

export function createAuthValidationError(
  code: AuthErrorCode,
  type?: AuthErrorVariant
): ValidationError {
  const message = formatErrorMessage(code, type || 'default');
  return new ValidationError(message, { code });
}

export function isValidationError(error: unknown): error is ValidationError {
  return error instanceof ValidationError;
}

export function getValidationErrorCode(error: Error): string {
  return isValidationError(error) ? error.code : 'UNKNOWN_ERROR';
}

export function getValidationErrorDetails(error: Error): ValidationDetail[] {
  return isValidationError(error) ? error.details : [];
} 
