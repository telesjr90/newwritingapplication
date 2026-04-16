import { z } from 'zod';
import crypto from 'crypto';

// Performance API polyfill for Node.js environment
const getPerformanceNow = (): number => {
  if (typeof performance !== 'undefined' && performance.now) {
    return performance.now();
  }
  return Date.now();
};

export interface OutputValidationRule<T> {
  name: string;
  description: string;
  validate: (value: T) => Promise<boolean> | boolean;
  severity: 'error' | 'warning' | 'info';
  category: 'format' | 'integrity' | 'business' | 'performance' | 'security';
  metadata?: {
    priority?: number;
    tags?: string[];
    expectedFormat?: string;
    threshold?: number;
    hash?: string;
  };
}

export interface OutputValidationResult {
  valid: boolean;
  errors: OutputValidationError[];
  warnings: OutputValidationError[];
  infos: OutputValidationError[];
  integrity: {
    hash: string;
    verified: boolean;
  };
  performance: {
    executionTime: number;
    memoryUsage: number;
    thresholdExceeded: boolean;
  };
  security: {
    sensitiveDataExposed: boolean;
    vulnerabilitiesDetected: string[];
  };
  metadata: {
    timestamp: number;
    validationDuration: number;
    rulesExecuted: string[];
  };
}

export interface OutputValidationError {
  rule: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
  category: string;
  details?: any;
  metadata?: Record<string, any>;
}

export class OutputValidator<T> {
  private rules: OutputValidationRule<T>[] = [];
  private schema?: z.ZodType<T>;
  private performanceThreshold: number;
  private expectedHash?: string;

  constructor(options: {
    schema?: z.ZodType<T>;
    performanceThreshold?: number;
    expectedHash?: string;
  } = {}) {
    this.schema = options.schema;
    this.performanceThreshold = options.performanceThreshold || 1000; // 1 second default
    this.expectedHash = options.expectedHash;
  }

  addRule(rule: OutputValidationRule<T>): this {
    this.rules.push(rule);
    return this;
  }

  addRules(rules: OutputValidationRule<T>[]): this {
    this.rules.push(...rules);
    return this;
  }

  private calculateHash(value: T): string {
    return crypto
      .createHash('sha256')
      .update(JSON.stringify(value))
      .digest('hex');
  }

  private checkIntegrity(value: T): { hash: string; verified: boolean } {
    const hash = this.calculateHash(value);
    return {
      hash,
      verified: !this.expectedHash || hash === this.expectedHash,
    };
  }

  private checkPerformance(startTime: number): {
    executionTime: number;
    memoryUsage: number;
    thresholdExceeded: boolean;
  } {
    const executionTime = performance.now() - startTime;
    const memoryUsage = process.memoryUsage().heapUsed;
    return {
      executionTime,
      memoryUsage,
      thresholdExceeded: executionTime > this.performanceThreshold,
    };
  }

  private checkSecurity(value: T): {
    sensitiveDataExposed: boolean;
    vulnerabilitiesDetected: string[];
  } {
    const sensitivePatterns = [
      /password/i,
      /secret/i,
      /token/i,
      /key/i,
      /auth/i,
      /credit_?card/i,
      /ssn/i,
    ];

    const valueStr = JSON.stringify(value);
    const sensitiveDataExposed = sensitivePatterns.some(pattern => pattern.test(valueStr));
    const vulnerabilitiesDetected: string[] = [];

    // Check for common security issues
    if (valueStr.includes('<script>')) {
      vulnerabilitiesDetected.push('XSS vulnerability detected');
    }
    if (valueStr.includes('SELECT') && valueStr.includes('FROM')) {
      vulnerabilitiesDetected.push('SQL injection vulnerability detected');
    }
    if (valueStr.includes('../')) {
      vulnerabilitiesDetected.push('Path traversal vulnerability detected');
    }

    return {
      sensitiveDataExposed,
      vulnerabilitiesDetected,
    };
  }

  async validate(value: T): Promise<OutputValidationResult> {
    const startTime = getPerformanceNow();
    const errors: OutputValidationError[] = [];
    const warnings: OutputValidationError[] = [];
    const infos: OutputValidationError[] = [];
    const rulesExecuted: string[] = [];

    // Schema validation
    if (this.schema) {
      try {
        this.schema.parse(value);
      } catch (error) {
        if (error instanceof z.ZodError) {
          error.errors.forEach((err: z.ZodIssue) => {
            errors.push({
              rule: 'schema_validation',
              message: err.message,
              severity: 'error',
              category: 'format',
              details: err,
            });
          });
        }
      }
    }

    // Custom rules validation
    for (const rule of this.rules) {
      try {
        const isValid = await Promise.resolve(rule.validate(value));
        rulesExecuted.push(rule.name);

        if (!isValid) {
          const error: OutputValidationError = {
            rule: rule.name,
            message: `Validation failed for rule: ${rule.name}`,
            severity: rule.severity,
            category: rule.category,
            metadata: rule.metadata,
          };

          switch (rule.severity) {
            case 'error':
              errors.push(error);
              break;
            case 'warning':
              warnings.push(error);
              break;
            case 'info':
              infos.push(error);
              break;
          }
        }
      } catch (error) {
        errors.push({
          rule: rule.name,
          message: `Rule execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          severity: 'error',
          category: rule.category,
        });
      }
    }

    // Integrity check
    const integrity = this.checkIntegrity(value);

    // Performance check
    const performance = this.checkPerformance(startTime);

    // Security check
    const security = this.checkSecurity(value);

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      infos,
      integrity,
      performance,
      security,
      metadata: {
        timestamp: Date.now(),
        validationDuration: getPerformanceNow() - startTime,
        rulesExecuted,
      },
    };
  }

  async validateMany(values: T[]): Promise<OutputValidationResult[]> {
    return Promise.all(values.map(value => this.validate(value)));
  }

  getRules(): OutputValidationRule<T>[] {
    return [...this.rules];
  }
}

export class OutputValidationRuleBuilder {
  static createFormatRule<T>(
    name: string,
    format: RegExp | ((value: T) => boolean),
    options: Partial<OutputValidationRule<T>> = {}
  ): OutputValidationRule<T> {
    return {
      name,
      description: options.description || `Validates format of ${name}`,
      validate: (value: T) =>
        format instanceof RegExp
          ? format.test(JSON.stringify(value))
          : format(value),
      severity: options.severity || 'error',
      category: 'format',
      metadata: {
        ...options.metadata,
        expectedFormat: format instanceof RegExp ? format.toString() : 'custom',
      },
    };
  }

  static createIntegrityRule<T>(
    name: string,
    expectedHash: string,
    options: Partial<OutputValidationRule<T>> = {}
  ): OutputValidationRule<T> {
    return {
      name,
      description: options.description || `Validates integrity of ${name}`,
      validate: (value: T) => {
        const hash = crypto
          .createHash('sha256')
          .update(JSON.stringify(value))
          .digest('hex');
        return hash === expectedHash;
      },
      severity: options.severity || 'error',
      category: 'integrity',
      metadata: {
        ...options.metadata,
        hash: expectedHash,
      },
    };
  }

  static createBusinessRule<T>(
    name: string,
    rule: (value: T) => boolean | Promise<boolean>,
    options: Partial<OutputValidationRule<T>> = {}
  ): OutputValidationRule<T> {
    return {
      name,
      description: options.description || `Validates business rule: ${name}`,
      validate: rule,
      severity: options.severity || 'error',
      category: 'business',
      metadata: options.metadata,
    };
  }

  static createPerformanceRule<T>(
    name: string,
    threshold: number,
    options: Partial<OutputValidationRule<T>> = {}
  ): OutputValidationRule<T> {
    const startTime = performance.now();
    return {
      name,
      description: options.description || `Validates performance of ${name}`,
      validate: (value: T) => {
        const duration = performance.now() - startTime;
        return duration <= threshold;
      },
      severity: options.severity || 'warning',
      category: 'performance',
      metadata: {
        ...options.metadata,
        threshold,
      },
    };
  }

  static createSecurityRule<T>(
    name: string,
    vulnerabilityCheck: (value: T) => boolean | Promise<boolean>,
    options: Partial<OutputValidationRule<T>> = {}
  ): OutputValidationRule<T> {
    return {
      name,
      description: options.description || `Validates security of ${name}`,
      validate: vulnerabilityCheck,
      severity: options.severity || 'error',
      category: 'security',
      metadata: options.metadata,
    };
  }
} 