import { z } from 'zod';
import { ProgressProps } from '../../components/design-system/Progress';

// Validation schemas
const progressValueSchema = z.number()
  .min(0, 'Progress value must be non-negative')
  .max(100, 'Progress value must not exceed 100');

const progressTotalSchema = z.number()
  .min(0, 'Total value must be non-negative');

const progressVariantSchema = z.enum([
  'linear',
  'circular',
  'steps',
  'countdown',
], {
  required_error: 'Progress variant is required',
  invalid_type_error: 'Invalid progress variant',
});

const progressSizeSchema = z.enum([
  'small',
  'medium',
  'large',
], {
  invalid_type_error: 'Invalid progress size',
}).optional();

const progressStatusSchema = z.enum([
  'default',
  'success',
  'warning',
  'error',
  'info',
], {
  invalid_type_error: 'Invalid progress status',
}).optional();

const progressAnimationSchema = z.enum([
  'smooth',
  'steps',
  'pulse',
], {
  invalid_type_error: 'Invalid animation type',
}).optional();

const progressLabelSchema = z.string()
  .max(100, 'Label must not exceed 100 characters')
  .optional();

// Main validation schema
const progressPropsSchema = z.object({
  variant: progressVariantSchema,
  value: progressValueSchema,
  total: progressTotalSchema.optional(),
  showValue: z.boolean().optional(),
  size: progressSizeSchema,
  status: progressStatusSchema,
  animation: progressAnimationSchema,
  label: progressLabelSchema,
  className: z.string().optional(),
  style: z.record(z.string()).optional(),
  'aria-label': z.string().optional(),
  'aria-valuetext': z.string().optional(),
  tabIndex: z.number().optional(),
  interactive: z.boolean().optional(),
  thickness: z.number().min(1).max(20).optional(),
  steps: z.number().min(2).max(20).optional(),
  locale: z.string().optional(),
  dir: z.enum(['ltr', 'rtl']).optional(),
});

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class ProgressValidator {
  static validate(props: ProgressProps): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
    };

    try {
      progressPropsSchema.parse(props);
    } catch (error) {
      if (error instanceof z.ZodError) {
        result.isValid = false;
        result.errors = error.errors.map(err => err.message);
      }
    }

    // Additional validation rules
    this.validateAccessibility(props, result);
    this.validatePerformance(props, result);
    this.validateUsability(props, result);

    return result;
  }

  private static validateAccessibility(props: ProgressProps, result: ValidationResult): void {
    // Check for proper ARIA attributes
    if (props.showValue && !props['aria-valuetext'] && !props['aria-label']) {
      result.warnings.push('Missing aria-valuetext or aria-label for screen readers');
    }

    // Check for interactive elements accessibility
    if (props.interactive && typeof props.tabIndex === 'undefined') {
      result.warnings.push('Interactive progress should have a tabIndex');
    }

    // Check for proper label usage
    if (!props.label && !props['aria-label']) {
      result.warnings.push('Progress should have either a visible label or aria-label');
    }
  }

  private static validatePerformance(props: ProgressProps, result: ValidationResult): void {
    // Check for potential performance issues
    if (props.animation === 'smooth' && props.steps && props.steps > 10) {
      result.warnings.push('High step count with smooth animation might impact performance');
    }

    // Check for unnecessary re-renders
    if (typeof props.value === 'number' && !Number.isInteger(props.value)) {
      result.warnings.push('Using decimal values might cause unnecessary re-renders');
    }
  }

  private static validateUsability(props: ProgressProps, result: ValidationResult): void {
    // Check for proper value formatting
    if (props.showValue && props.value > 100) {
      result.warnings.push('Progress value exceeds 100%, might confuse users');
    }

    // Check for proper step configuration
    if (props.variant === 'steps' && (!props.steps || props.steps < 2)) {
      result.errors.push('Steps variant requires at least 2 steps');
    }

    // Check for proper thickness configuration
    if (props.variant === 'circular' && props.thickness && props.thickness > 10) {
      result.warnings.push('Thick circular progress might look unbalanced');
    }

    // Check for proper label length
    if (props.label && props.label.length > 50) {
      result.warnings.push('Long labels might cause layout issues');
    }
  }

  static validateBatch(propsArray: ProgressProps[]): ValidationResult[] {
    return propsArray.map(props => this.validate(props));
  }

  static validateWithCustomRules(
    props: ProgressProps,
    customRules: Array<(props: ProgressProps) => string[]>
  ): ValidationResult {
    const result = this.validate(props);

    customRules.forEach(rule => {
      const customErrors = rule(props);
      result.errors.push(...customErrors);
      result.isValid = result.isValid && customErrors.length === 0;
    });

    return result;
  }
} 