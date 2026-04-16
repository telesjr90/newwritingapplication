import { ERROR_CODES } from '@/types/validation/constants/validation/errorCodes';

// General validation error types
export type ValidationErrorCode = keyof typeof ERROR_CODES;
export type ValidationErrorVariant = 'default' | 'field';

// Domain-specific error types
export type DomainErrorVariant = 'name' | 'type' | 'metrics';
export type MetricsErrorVariant = 'range' | 'required';
export type RelationshipErrorVariant = 'type' | 'target' | 'circular';

// Auth-specific error types
export type AuthErrorCode = Extract<
  ValidationErrorCode,
  'INVALID_CREDENTIALS' | 'INVALID_TOKEN' | 'TOKEN_EXPIRED'
>;
export type AuthErrorVariant = 'email' | 'password' | 'format' | 'signature' | 'refresh' | 'default';

// HTTP error types
export type HttpErrorCode = Extract<
  ValidationErrorCode,
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'UNPROCESSABLE_ENTITY'
  | 'INTERNAL_SERVER_ERROR'
>;

// Error message variants by code
export type ErrorMessageVariants = {
  [K in ValidationErrorCode]: K extends 'VALIDATION_ERROR' | 'INVALID_INPUT' | 'REQUIRED_FIELD' | 'INVALID_FORMAT'
    ? ValidationErrorVariant
    : K extends 'BAD_REQUEST'
    ? 'default' | 'details'
    : K extends 'UNAUTHORIZED'
    ? 'default' | 'token' | 'credentials'
    : K extends 'FORBIDDEN'
    ? 'default' | 'permission'
    : K extends 'NOT_FOUND'
    ? 'default' | 'resource'
    : K extends 'CONFLICT'
    ? 'default' | 'duplicate'
    : K extends 'INVALID_DOMAIN'
    ? DomainErrorVariant
    : K extends 'INVALID_METRICS'
    ? MetricsErrorVariant
    : K extends 'INVALID_RELATIONSHIP'
    ? RelationshipErrorVariant
    : K extends 'INVALID_CREDENTIALS'
    ? 'default' | 'email' | 'password'
    : K extends 'INVALID_TOKEN'
    ? 'default' | 'format' | 'signature'
    : K extends 'TOKEN_EXPIRED'
    ? 'default' | 'refresh'
    : never;
};

export type ErrorVariant<T extends ValidationErrorCode> = T extends keyof ErrorMessageVariants 
  ? ErrorMessageVariants[T] 
  : never; 
