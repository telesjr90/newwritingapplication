import { ValidationError } from '../../types/validation/errors';
import { ValidationDetail } from '../../types/validation/joi';

export function createValidationError(message: string, code?: string): ValidationError {
  return new ValidationError(message, { code });
}

export function createValidationErrorWithDetails(
  message: string,
  details: ValidationDetail[]
): ValidationError {
  return new ValidationError(message, { details });
}

export function createValidationErrorWithRequestId(
  message: string,
  requestId: string
): ValidationError {
  return new ValidationError(message, { requestId });
}

export function validateErrorResponse(error: ValidationError, expected: {
  message?: string;
  code?: string;
  details?: ValidationDetail[];
  requestId?: string;
}): void {
  const response = error.toResponse();

  if (expected.message) {
    expect(response.error).toBe(expected.message);
  }
  if (expected.code) {
    expect(response.code).toBe(expected.code);
  }
  if (expected.details) {
    expect(response.details).toEqual(expected.details);
  }
  if (expected.requestId) {
    expect(response.requestId).toBe(expected.requestId);
  }
}

export function validateErrorDetails(error: ValidationError, expectedDetails: ValidationDetail[]): void {
  expect(error.details).toEqual(expectedDetails);
}

export function validateErrorCode(error: ValidationError, expectedCode: string): void {
  expect(error.code).toBe(expectedCode);
}

export function validateErrorMessage(error: ValidationError, expectedMessage: string): void {
  expect(error.message).toBe(expectedMessage);
} 