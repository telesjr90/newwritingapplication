import { Schema as JoiSchema } from 'joi';
import type { ValidationError, ValidationErrorDetail, ValidationResult } from './validation-core';

// Joi-specific types
export type Schema = JoiSchema;

export interface JoiErrorDetail extends ValidationErrorDetail {
  message: string;
  path: Array<string | number>;
  type: string;
  context?: {
    [key: string]: unknown;
    key?: string;
    label?: string;
    value?: unknown;
  };
}

export interface JoiValidationError extends ValidationError {
  details?: JoiErrorDetail[];
}

export interface JoiValidationResult extends ValidationResult {
  error?: JoiValidationError;
}

export interface JoiValidationOptions {
  abortEarly?: boolean;
  allowUnknown?: boolean;
  stripUnknown?: boolean;
  convert?: boolean;
  presence?: 'optional' | 'required' | 'forbidden';
  context?: Record<string, unknown>;
  messages?: Record<string, string>;
}

// Helper type for extracting inferred type from Joi schema
export type InferType<T extends JoiSchema> = T extends JoiSchema<infer U> ? U : never;

// Helper type for validation function parameters
export interface ValidationFunction<T> {
  (value: unknown, options?: JoiValidationOptions): JoiValidationResult;
}

// Helper type for schema description
export interface SchemaDescription {
  type: string;
  flags?: Record<string, unknown>;
  rules?: Array<{
    name: string;
    args?: Record<string, unknown>;
  }>;
  allow?: unknown[];
  invalid?: unknown[];
  valid?: unknown[];
}
