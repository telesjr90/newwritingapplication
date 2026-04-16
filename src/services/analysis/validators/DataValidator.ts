import { z } from 'zod';

// Core validation error type
export class ValidationError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Validation result type
export interface ValidationResult<T> {
  isValid: boolean;
  data?: T;
  errors?: ValidationError[];
}

// Base validator class
export class DataValidator {
  private static instance: DataValidator;
  private validationCache: Map<string, ValidationResult<unknown>>;

  private constructor() {
    this.validationCache = new Map();
  }

  static getInstance(): DataValidator {
    if (!DataValidator.instance) {
      DataValidator.instance = new DataValidator();
    }
    return DataValidator.instance;
  }

  // Generic validation method with caching
  async validate<T>(
    data: unknown,
    schema: z.ZodType<T>,
    cacheKey?: string
  ): Promise<ValidationResult<T>> {
    if (cacheKey && this.validationCache.has(cacheKey)) {
      return this.validationCache.get(cacheKey) as ValidationResult<T>;
    }

    try {
      const validatedData = await schema.parseAsync(data);
      const result: ValidationResult<T> = {
        isValid: true,
        data: validatedData,
      };

      if (cacheKey) {
        this.validationCache.set(cacheKey, result);
      }

      return result;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const validationErrors = error.errors.map(
          (err) =>
            new ValidationError(
              err.message,
              'VALIDATION_ERROR',
              { path: err.path, code: err.code }
            )
        );

        return {
          isValid: false,
          errors: validationErrors,
        };
      }

      throw error;
    }
  }

  // Clear cache for specific key or entire cache
  clearCache(cacheKey?: string): void {
    if (cacheKey) {
      this.validationCache.delete(cacheKey);
    } else {
      this.validationCache.clear();
    }
  }

  // Batch validation
  async validateBatch<T>(
    items: unknown[],
    schema: z.ZodType<T>
  ): Promise<ValidationResult<T>[]> {
    return Promise.all(
      items.map((item) => this.validate(item, schema))
    );
  }

  // Health check method
  async checkHealth(): Promise<boolean> {
    try {
      const testSchema = z.object({ test: z.string() });
      const testData = { test: 'health_check' };
      const result = await this.validate(testData, testSchema);
      return result.isValid;
    } catch {
      return false;
    }
  }
}
