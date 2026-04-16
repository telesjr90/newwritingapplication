import { Schema as JoiSchema, ValidationError as JoiValidationError } from 'joi';

export interface ValidationDetail {
  path: string;
  message: string;
  type: string;
}

export interface ValidationResult {
  error?: JoiValidationError;
  value: unknown;
}

export interface ValidationOptions {
  abortEarly?: boolean;
  allowUnknown?: boolean;
  stripUnknown?: boolean;
}

export type Schema = JoiSchema;
export type ValidationError = JoiValidationError; 