import { ValidationErrorDetail } from './validation-core';

export interface ValidationErrorResponse {
  error: string;
  code: string;
  details: ValidationErrorDetail[];
  requestId?: string;
}

export interface ValidationErrorOptions {
  code?: string;
  details?: ValidationErrorDetail[];
  requestId?: string;
}

export class ValidationError extends Error {
  public readonly code: string;
  public readonly details: ValidationErrorDetail[];
  public readonly requestId?: string;

  constructor(message: string, options: ValidationErrorOptions = {}) {
    super(message);
    this.name = 'ValidationError';
    this.code = options.code || 'VALIDATION_ERROR';
    this.details = options.details || [];
    this.requestId = options.requestId;
  }

  toResponse(): ValidationErrorResponse {
    return {
      error: this.message,
      code: this.code,
      details: this.details,
      requestId: this.requestId
    };
  }

  static fromJoi(error: Error & { details?: ValidationErrorDetail[] }): ValidationError {
    return new ValidationError('Validation failed', {
      details: error.details || []
    });
  }

  static fromSchema(message: string, details: ValidationErrorDetail[]): ValidationError {
    return new ValidationError(message, { details });
  }

  static fromField(field: string, message: string): ValidationError {
    return new ValidationError(message, {
      details: [{
        path: [field],
        message,
        type: 'field.invalid'
      }]
    });
  }
}
