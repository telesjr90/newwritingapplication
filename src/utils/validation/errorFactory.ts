import { ValidationError, ValidationErrorOptions } from '@/utils/validation/types/validation/errors';
import { ValidationDetail } from '@/utils/validation/types/validation/joi';

export class ValidationErrorFactory {
  static create(message: string, options: ValidationErrorOptions = {}): ValidationError {
    return new ValidationError(message, options);
  }

  static fromJoi(error: Error & { details?: ValidationDetail[] }): ValidationError {
    return ValidationError.fromJoi(error);
  }

  static fromSchema(message: string, details: ValidationDetail[]): ValidationError {
    return ValidationError.fromSchema(message, details);
  }

  static fromField(field: string, message: string): ValidationError {
    return ValidationError.fromField(field, message);
  }

  static badRequest(message: string, details?: ValidationDetail[]): ValidationError {
    return new ValidationError(message, {
      code: 'BAD_REQUEST',
      details
    });
  }

  static unauthorized(message = 'Unauthorized'): ValidationError {
    return new ValidationError(message, {
      code: 'UNAUTHORIZED'
    });
  }

  static forbidden(message = 'Forbidden'): ValidationError {
    return new ValidationError(message, {
      code: 'FORBIDDEN'
    });
  }

  static notFound(message = 'Not Found'): ValidationError {
    return new ValidationError(message, {
      code: 'NOT_FOUND'
    });
  }

  static conflict(message: string, details?: ValidationDetail[]): ValidationError {
    return new ValidationError(message, {
      code: 'CONFLICT',
      details
    });
  }

  static unprocessableEntity(message: string, details?: ValidationDetail[]): ValidationError {
    return new ValidationError(message, {
      code: 'UNPROCESSABLE_ENTITY',
      details
    });
  }
} 
