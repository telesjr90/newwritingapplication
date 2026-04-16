declare module 'validation' {
  // Import all types from the validation/core.ts file
  export * from './validation/core';

  // Add any additional type declarations specific to the module
  export interface ValidationOptions {
    strict?: boolean;
    customValidators?: Record<string, (value: any) => boolean>;
    errorMessages?: Record<string, string>;
  }
}
