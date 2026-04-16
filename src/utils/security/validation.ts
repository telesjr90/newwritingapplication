import { z } from 'zod';
import { BeliefSanitizationError, BeliefValidationError } from '@/utils/security/errors/types';
import DOMPurify from 'dompurify';

/**
 * Security validation configuration
 */
export interface SecurityValidationConfig {
  allowedTags?: string[];
  allowedAttributes?: string[];
  maxLength?: number;
  minLength?: number;
  pattern?: RegExp;
}

/**
 * Default security validation configuration
 */
const defaultConfig: SecurityValidationConfig = {
  allowedTags: ['p', 'br', 'b', 'i', 'em', 'strong', 'a', 'ul', 'ol', 'li'],
  allowedAttributes: ['href', 'title', 'target'],
  maxLength: 10000,
  minLength: 1,
};

/**
 * Security validation schemas
 */
export const SecuritySchemas = {
  email: z
    .string()
    .email()
    .min(5)
    .max(254)
    .regex(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/),
  
  password: z
    .string()
    .min(8)
    .max(100)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/),
  
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_-]+$/),
  
  url: z
    .string()
    .url()
    .max(2048)
    .regex(/^https?:\/\/.+/),
  
  text: z
    .string()
    .min(defaultConfig.minLength!)
    .max(defaultConfig.maxLength!),
};

/**
 * Security validation service
 */
export class SecurityValidation {
  private config: SecurityValidationConfig;

  constructor(config: SecurityValidationConfig = defaultConfig) {
    this.config = { ...defaultConfig, ...config };
  }

  /**
   * Sanitizes HTML content
   */
  sanitizeHtml(input: string): string {
    try {
      const sanitized = DOMPurify.sanitize(input, {
        ALLOWED_TAGS: this.config.allowedTags,
        ALLOWED_ATTR: this.config.allowedAttributes,
      });

      if (!sanitized) {
        throw new BeliefSanitizationError('Failed to sanitize HTML content', {
          value: input,
          reason: 'Empty result after sanitization',
        });
      }

      return sanitized;
    } catch (error) {
      throw new BeliefSanitizationError('Failed to sanitize HTML content', {
        value: input,
        reason: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Validates email address
   */
  validateEmail(email: string): string {
    try {
      return SecuritySchemas.email.parse(email);
    } catch (error) {
      throw new BeliefValidationError('Invalid email address', {
        value: email,
        errors: error instanceof z.ZodError ? error.errors : undefined,
      });
    }
  }

  /**
   * Validates password
   */
  validatePassword(password: string): string {
    try {
      return SecuritySchemas.password.parse(password);
    } catch (error) {
      throw new BeliefValidationError('Invalid password format', {
        errors: error instanceof z.ZodError ? error.errors : undefined,
      });
    }
  }

  /**
   * Validates username
   */
  validateUsername(username: string): string {
    try {
      return SecuritySchemas.username.parse(username);
    } catch (error) {
      throw new BeliefValidationError('Invalid username format', {
        value: username,
        errors: error instanceof z.ZodError ? error.errors : undefined,
      });
    }
  }

  /**
   * Validates URL
   */
  validateUrl(url: string): string {
    try {
      return SecuritySchemas.url.parse(url);
    } catch (error) {
      throw new BeliefValidationError('Invalid URL format', {
        value: url,
        errors: error instanceof z.ZodError ? error.errors : undefined,
      });
    }
  }

  /**
   * Validates text content
   */
  validateText(text: string): string {
    try {
      if (this.config.pattern && !this.config.pattern.test(text)) {
        throw new BeliefValidationError('Text does not match required pattern', {
          value: text,
          pattern: this.config.pattern.toString(),
        });
      }

      return SecuritySchemas.text.parse(text);
    } catch (error) {
      throw new BeliefValidationError('Invalid text content', {
        value: text,
        errors: error instanceof z.ZodError ? error.errors : undefined,
      });
    }
  }

  /**
   * Sanitizes and validates input
   */
  sanitizeAndValidate(input: string, options: {
    sanitize?: boolean;
    validate?: keyof typeof SecuritySchemas;
  } = {}): string {
    let processed = input;

    if (options.sanitize) {
      processed = this.sanitizeHtml(processed);
    }

    if (options.validate) {
      const schema = SecuritySchemas[options.validate];
      try {
        processed = schema.parse(processed);
      } catch (error) {
        throw new BeliefValidationError(`Invalid ${options.validate} format`, {
          value: processed,
          errors: error instanceof z.ZodError ? error.errors : undefined,
        });
      }
    }

    return processed;
  }
} 
