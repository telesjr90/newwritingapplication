import { z } from 'zod';
import { ValidationSchema, ValidationRule } from './ValidationSchema';
import { ValidationRuleGenerator } from './ValidationRuleGenerator';
import { Step, UserInteraction, FeedbackData } from '../../types/navigation';

export interface ValidationSuite<T> {
  name: string;
  description: string;
  schema: ValidationSchema<T>;
  rules: ValidationRule<T>[];
}

export class ValidationSuiteGenerator {
  static generateStepValidationSuite(): ValidationSuite<Step> {
    const schema = z.object({
      id: z.string().uuid(),
      title: z.string().min(1).max(100),
      description: z.string().min(1).max(500),
      completed: z.boolean(),
      order: z.number().int().min(1),
      prerequisites: z.array(z.string().uuid()),
      nextSteps: z.array(z.string().uuid()),
      progress: z.number().min(0).max(100),
      estimatedTime: z.number().min(0),
    });

    const rules: ValidationRule<Step>[] = [
      // Basic validation rules
      ValidationRuleGenerator.createRequiredRule('id'),
      ValidationRuleGenerator.createRequiredRule('title'),
      ValidationRuleGenerator.createRequiredRule('description'),
      ValidationRuleGenerator.createRangeRule('progress', 0, 100),
      ValidationRuleGenerator.createRangeRule('estimatedTime', 0, 480), // Max 8 hours

      // Complex validation rules
      ValidationRuleGenerator.createCustomRule(
        'prerequisites_not_circular',
        (step: Step) => !step.prerequisites.includes(step.id),
        {
          description: 'Validates that a step does not reference itself in prerequisites',
          message: 'A step cannot be its own prerequisite',
        }
      ),

      ValidationRuleGenerator.createCustomRule(
        'next_steps_not_circular',
        (step: Step) => !step.nextSteps.includes(step.id),
        {
          description: 'Validates that a step does not reference itself in next steps',
          message: 'A step cannot be its own next step',
        }
      ),

      ValidationRuleGenerator.createCustomRule(
        'progress_completed_consistency',
        (step: Step) => !step.completed || step.progress === 100,
        {
          description: 'Validates that completed steps have 100% progress',
          message: 'Completed steps must have 100% progress',
          severity: 'warning',
        }
      ),
    ];

    return {
      name: 'Step Validation Suite',
      description: 'Comprehensive validation suite for Step entities',
      schema: new ValidationSchema<Step>(schema),
      rules,
    };
  }

  static generateInteractionValidationSuite(): ValidationSuite<UserInteraction> {
    const schema = z.object({
      stepId: z.string().uuid(),
      action: z.enum(['view', 'complete', 'start', 'abandon']),
      timestamp: z.number(),
      duration: z.number().optional(),
      metadata: z.record(z.any()).optional(),
    });

    const rules: ValidationRule<UserInteraction>[] = [
      // Basic validation rules
      ValidationRuleGenerator.createRequiredRule('stepId'),
      ValidationRuleGenerator.createRequiredRule('action'),
      ValidationRuleGenerator.createRequiredRule('timestamp'),

      // Complex validation rules
      ValidationRuleGenerator.createCustomRule(
        'timestamp_not_future',
        (interaction: UserInteraction) => interaction.timestamp <= Date.now(),
        {
          description: 'Validates that interaction timestamp is not in the future',
          message: 'Interaction timestamp cannot be in the future',
        }
      ),

      ValidationRuleGenerator.createCustomRule(
        'duration_positive',
        (interaction: UserInteraction) => 
          interaction.duration === undefined || interaction.duration >= 0,
        {
          description: 'Validates that duration is positive when present',
          message: 'Duration must be positive when specified',
        }
      ),

      ValidationRuleGenerator.createCustomRule(
        'complete_has_duration',
        (interaction: UserInteraction) =>
          interaction.action !== 'complete' || interaction.duration !== undefined,
        {
          description: 'Validates that complete actions have duration',
          message: 'Complete actions must specify duration',
          severity: 'warning',
        }
      ),
    ];

    return {
      name: 'User Interaction Validation Suite',
      description: 'Comprehensive validation suite for UserInteraction entities',
      schema: new ValidationSchema<UserInteraction>(schema),
      rules,
    };
  }

  static generateFeedbackValidationSuite(): ValidationSuite<FeedbackData> {
    const schema = z.object({
      stepId: z.string().uuid(),
      rating: z.number().min(1).max(5),
      comment: z.string().optional(),
      userId: z.string().uuid(),
      timestamp: z.number(),
      category: z.enum(['usability', 'content', 'technical', 'general']),
      metadata: z.record(z.any()).optional(),
    });

    const rules: ValidationRule<FeedbackData>[] = [
      // Basic validation rules
      ValidationRuleGenerator.createRequiredRule('stepId'),
      ValidationRuleGenerator.createRequiredRule('rating'),
      ValidationRuleGenerator.createRequiredRule('userId'),
      ValidationRuleGenerator.createRangeRule('rating', 1, 5),

      // Complex validation rules
      ValidationRuleGenerator.createCustomRule(
        'timestamp_not_future',
        (feedback: FeedbackData) => feedback.timestamp <= Date.now(),
        {
          description: 'Validates that feedback timestamp is not in the future',
          message: 'Feedback timestamp cannot be in the future',
        }
      ),

      ValidationRuleGenerator.createCustomRule(
        'low_rating_has_comment',
        (feedback: FeedbackData) =>
          feedback.rating > 2 || feedback.comment !== undefined,
        {
          description: 'Validates that low ratings have comments',
          message: 'Please provide a comment for ratings of 2 or lower',
          severity: 'warning',
        }
      ),

      ValidationRuleGenerator.createCustomRule(
        'valid_metadata_keys',
        (feedback: FeedbackData) => {
          if (!feedback.metadata) return true;
          const validKeys = ['timeSpent', 'attempts', 'completion', 'sentiment'];
          return Object.keys(feedback.metadata).every(key => validKeys.includes(key));
        },
        {
          description: 'Validates that metadata only contains allowed keys',
          message: 'Metadata contains invalid keys',
          severity: 'warning',
        }
      ),
    ];

    return {
      name: 'Feedback Validation Suite',
      description: 'Comprehensive validation suite for FeedbackData entities',
      schema: new ValidationSchema<FeedbackData>(schema),
      rules,
    };
  }
} 