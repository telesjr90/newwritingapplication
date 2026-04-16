export interface SanitizationRule<T> {
  name: string;
  description: string;
  sanitize: (value: T) => T;
  metadata?: {
    category?: string;
    priority?: number;
    tags?: string[];
  };
}

export interface SanitizationResult<T> {
  original: T;
  sanitized: T;
  changes: SanitizationChange[];
  metadata: {
    rulesApplied: string[];
    totalChanges: number;
    executionTime: number;
  };
}

export interface SanitizationChange {
  rule: string;
  field: string;
  originalValue: any;
  sanitizedValue: any;
  metadata?: Record<string, any>;
}

export class Sanitizer<T> {
  private rules: SanitizationRule<T>[] = [];

  addRule(rule: SanitizationRule<T>): this {
    this.rules.push(rule);
    return this;
  }

  addRules(rules: SanitizationRule<T>[]): this {
    this.rules.push(...rules);
    return this;
  }

  async sanitize(value: T): Promise<SanitizationResult<T>> {
    const startTime = performance.now();
    const changes: SanitizationChange[] = [];
    const rulesApplied: string[] = [];
    let sanitized = { ...value };

    for (const rule of this.rules) {
      const beforeSanitization = { ...sanitized };
      sanitized = await Promise.resolve(rule.sanitize(sanitized));
      rulesApplied.push(rule.name);

      // Detect changes by comparing objects
      Object.keys(sanitized).forEach(key => {
        if (beforeSanitization[key] !== sanitized[key]) {
          changes.push({
            rule: rule.name,
            field: key,
            originalValue: beforeSanitization[key],
            sanitizedValue: sanitized[key],
            metadata: rule.metadata,
          });
        }
      });
    }

    return {
      original: value,
      sanitized,
      changes,
      metadata: {
        rulesApplied,
        totalChanges: changes.length,
        executionTime: performance.now() - startTime,
      },
    };
  }

  async sanitizeMany(values: T[]): Promise<SanitizationResult<T>[]> {
    return Promise.all(values.map(value => this.sanitize(value)));
  }

  getRules(): SanitizationRule<T>[] {
    return [...this.rules];
  }
}

export class SanitizerFactory {
  static createStringRule(
    field: string,
    options: {
      trim?: boolean;
      lowercase?: boolean;
      uppercase?: boolean;
      removeSpaces?: boolean;
      maxLength?: number;
      replacePattern?: { pattern: RegExp; replacement: string };
    } = {}
  ): SanitizationRule<any> {
    return {
      name: `string_sanitizer_${field}`,
      description: `Sanitizes string field: ${field}`,
      sanitize: (value: any) => {
        if (typeof value[field] !== 'string') return value;

        let sanitized = value[field];

        if (options.trim) {
          sanitized = sanitized.trim();
        }

        if (options.lowercase) {
          sanitized = sanitized.toLowerCase();
        }

        if (options.uppercase) {
          sanitized = sanitized.toUpperCase();
        }

        if (options.removeSpaces) {
          sanitized = sanitized.replace(/\s+/g, '');
        }

        if (options.maxLength && sanitized.length > options.maxLength) {
          sanitized = sanitized.slice(0, options.maxLength);
        }

        if (options.replacePattern) {
          sanitized = sanitized.replace(
            options.replacePattern.pattern,
            options.replacePattern.replacement
          );
        }

        return { ...value, [field]: sanitized };
      },
      metadata: {
        category: 'string',
        tags: Object.keys(options),
      },
    };
  }

  static createNumberRule(
    field: string,
    options: {
      min?: number;
      max?: number;
      round?: boolean;
      precision?: number;
    } = {}
  ): SanitizationRule<any> {
    return {
      name: `number_sanitizer_${field}`,
      description: `Sanitizes number field: ${field}`,
      sanitize: (value: any) => {
        if (typeof value[field] !== 'number') return value;

        let sanitized = value[field];

        if (options.min !== undefined) {
          sanitized = Math.max(options.min, sanitized);
        }

        if (options.max !== undefined) {
          sanitized = Math.min(options.max, sanitized);
        }

        if (options.round) {
          sanitized = Math.round(sanitized);
        }

        if (options.precision !== undefined) {
          sanitized = Number(sanitized.toFixed(options.precision));
        }

        return { ...value, [field]: sanitized };
      },
      metadata: {
        category: 'number',
        tags: Object.keys(options),
      },
    };
  }

  static createArrayRule(
    field: string,
    options: {
      maxLength?: number;
      unique?: boolean;
      sort?: boolean;
      filter?: (item: any) => boolean;
    } = {}
  ): SanitizationRule<any> {
    return {
      name: `array_sanitizer_${field}`,
      description: `Sanitizes array field: ${field}`,
      sanitize: (value: any) => {
        if (!Array.isArray(value[field])) return value;

        let sanitized = [...value[field]];

        if (options.unique) {
          sanitized = Array.from(new Set(sanitized));
        }

        if (options.filter) {
          sanitized = sanitized.filter(options.filter);
        }

        if (options.sort) {
          sanitized.sort();
        }

        if (options.maxLength && sanitized.length > options.maxLength) {
          sanitized = sanitized.slice(0, options.maxLength);
        }

        return { ...value, [field]: sanitized };
      },
      metadata: {
        category: 'array',
        tags: Object.keys(options),
      },
    };
  }

  static createObjectRule(
    field: string,
    options: {
      allowedKeys?: string[];
      defaultValues?: Record<string, any>;
      transform?: (obj: any) => any;
    } = {}
  ): SanitizationRule<any> {
    return {
      name: `object_sanitizer_${field}`,
      description: `Sanitizes object field: ${field}`,
      sanitize: (value: any) => {
        if (typeof value[field] !== 'object' || value[field] === null) return value;

        let sanitized = { ...value[field] };

        if (options.allowedKeys) {
          sanitized = Object.fromEntries(
            Object.entries(sanitized).filter(([key]) => options.allowedKeys!.includes(key))
          );
        }

        if (options.defaultValues) {
          sanitized = { ...options.defaultValues, ...sanitized };
        }

        if (options.transform) {
          sanitized = options.transform(sanitized);
        }

        return { ...value, [field]: sanitized };
      },
      metadata: {
        category: 'object',
        tags: Object.keys(options),
      },
    };
  }

  static createCustomRule<T>(
    name: string,
    sanitizer: (value: T) => T,
    description: string = '',
    metadata: Record<string, any> = {}
  ): SanitizationRule<T> {
    return {
      name,
      description: description || `Custom sanitization rule: ${name}`,
      sanitize: sanitizer,
      metadata,
    };
  }
} 