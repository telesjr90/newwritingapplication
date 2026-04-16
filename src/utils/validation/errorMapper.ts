import { ValidationError as JoiValidationError } from 'joi';
import { ValidationError } from '@/utils/validation/types/validation/errors';
import { ValidationDetail } from '@/utils/validation/types/validation/joi';
import { ValidationErrorCode } from '@/utils/validation/types/validation/errorTypes';
import { formatErrorMessage } from '@/utils/validation/constants/validation/errorMessages';

export function mapJoiError(error: JoiValidationError): ValidationError {
  const details = mapJoiDetails(error.details);
  const code = inferErrorCode(details);
  const message = formatErrorMessage(code);

  return new ValidationError(message, { code, details });
}

function mapJoiDetails(joiDetails: JoiValidationError['details']): ValidationDetail[] {
  return joiDetails.map(detail => ({
    path: detail.path.map(String),
    message: detail.message,
    type: detail.type
  }));
}

function inferErrorCode(details: ValidationDetail[]): ValidationErrorCode {
  if (!details.length) {
    return 'VALIDATION_ERROR';
  }

  const type = details[0].type;

  switch (true) {
    case type.includes('required'):
      return 'REQUIRED_FIELD';
    case type.includes('format'):
      return 'INVALID_FORMAT';
    case type.includes('pattern'):
    case type.includes('email'):
    case type.includes('string'):
    case type.includes('number'):
      return 'INVALID_INPUT';
    case type.includes('domain'):
      return 'INVALID_DOMAIN';
    case type.includes('metrics'):
      return 'INVALID_METRICS';
    case type.includes('relationship'):
      return 'INVALID_RELATIONSHIP';
    case type.includes('credentials'):
      return 'INVALID_CREDENTIALS';
    case type.includes('token'):
      return 'INVALID_TOKEN';
    default:
      return 'VALIDATION_ERROR';
  }
}

export function mapHttpError(statusCode: number, message?: string): ValidationError {
  switch (statusCode) {
    case 400:
      return new ValidationError(message || 'Bad Request', { code: 'BAD_REQUEST' });
    case 401:
      return new ValidationError(message || 'Unauthorized', { code: 'UNAUTHORIZED' });
    case 403:
      return new ValidationError(message || 'Forbidden', { code: 'FORBIDDEN' });
    case 404:
      return new ValidationError(message || 'Not Found', { code: 'NOT_FOUND' });
    case 409:
      return new ValidationError(message || 'Conflict', { code: 'CONFLICT' });
    case 422:
      return new ValidationError(message || 'Unprocessable Entity', { code: 'UNPROCESSABLE_ENTITY' });
    default:
      return new ValidationError(message || 'Internal Server Error', { code: 'INTERNAL_SERVER_ERROR' });
  }
} 
