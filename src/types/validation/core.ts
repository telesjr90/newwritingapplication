// Core validation types that are framework-agnostic
export interface ValidationPath {
  path?: (string | number)[];
}

export interface ValidationValue {
  value: unknown;
}

export interface ValidationErrorDetail {
  message: string;
  type: string;
  path?: (string | number)[];
}

export interface ValidationError {
  message: string;
  details?: ValidationErrorDetail[];
}

export interface ValidationResult extends ValidationValue {
  error?: ValidationError;
}

export interface ValidationContext extends ValidationPath, ValidationValue {
  label?: string;
  stripUnknown?: boolean;
}

export interface ValidationMessage {
  key: string;
  template: string;
  context?: ValidationContext;
}

export interface ValidationRule {
  name: string;
  args?: Record<string, unknown>;
  message?: string | ValidationMessage;
}

export interface ValidationConfig {
  rules?: ValidationRule[];
  messages?: Record<string, string>;
}

export interface ValidationOptions {
  abortEarly?: boolean;
  allowUnknown?: boolean;
  stripUnknown?: boolean;
}
