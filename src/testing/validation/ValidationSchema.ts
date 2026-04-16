import { z } from 'zod';

export interface ValidationRule<T> {
  name: string;
  description: string;
  severity: 'error' | 'warning' | 'info';
  validate: (value: T) => boolean;
  message: string;
  metadata?: {
    category?: string;
    priority?: number;
    tags?: string[];
  };
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  infos: ValidationError[];
  coverage: ValidationCoverage;
}

export interface ValidationError {
  rule: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
  path?: string[];
  value?: any;
  metadata?: Record<string, any>;
}

export interface ValidationCoverage {
  totalRules: number;
  rulesExecuted: number;
  coverage: number;
  uncoveredRules: string[];
  ruleExecutionTimes: Record<string, number>;
}

export class ValidationSchema<T> {
  private rules: ValidationRule<T>[] = [];
  private schema: z.ZodType<T>;

  constructor(schema: z.ZodType<T>) {
    this.schema = schema;
  }

  addRule(rule: ValidationRule<T>): this {
    this.rules.push(rule);
    return this;
  }

  addRules(rules: ValidationRule<T>[]): this {
    this.rules.push(...rules);
    return this;
  }

  async validate(value: T): Promise<ValidationResult> {
    const errors: ValidationError[] = [];
    const warnings: ValidationError[] = [];
    const infos: ValidationError[] = [];
    const ruleExecutionTimes: Record<string, number> = {};
    const uncoveredRules: string[] = [];

    // First, validate against the Zod schema
    try {
      this.schema.parse(value);
    } catch (error) {
      if (error instanceof z.ZodError) {
        error.errors.forEach(err => {
          errors.push({
            rule: 'schema_validation',
            message: err.message,
            severity: 'error',
            path: err.path.map(String),
            value: err.code,
          });
        });
      }
    }

    // Then, run custom validation rules
    for (const rule of this.rules) {
      const startTime = performance.now();
      try {
        const isValid = await Promise.resolve(rule.validate(value));
        if (!isValid) {
          const error: ValidationError = {
            rule: rule.name,
            message: rule.message,
            severity: rule.severity,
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
        ruleExecutionTimes[rule.name] = performance.now() - startTime;
      } catch (error) {
        uncoveredRules.push(rule.name);
        errors.push({
          rule: rule.name,
          message: `Rule execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          severity: 'error',
        });
      }
    }

    const coverage: ValidationCoverage = {
      totalRules: this.rules.length,
      rulesExecuted: this.rules.length - uncoveredRules.length,
      coverage: (this.rules.length - uncoveredRules.length) / this.rules.length,
      uncoveredRules,
      ruleExecutionTimes,
    };

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      infos,
      coverage,
    };
  }

  async validateMany(values: T[]): Promise<ValidationResult[]> {
    return Promise.all(values.map(value => this.validate(value)));
  }

  getSchema(): z.ZodType<T> {
    return this.schema;
  }

  getRules(): ValidationRule<T>[] {
    return [...this.rules];
  }
} 