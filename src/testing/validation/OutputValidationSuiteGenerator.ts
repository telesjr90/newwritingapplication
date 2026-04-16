import { z } from 'zod';
import { OutputValidator, OutputValidationRule, OutputValidationRuleBuilder } from './OutputValidator';
import { Step, UserInteraction, FeedbackData } from '../../types/navigation';

export interface OutputValidationSuite<T> {
  name: string;
  description: string;
  validator: OutputValidator<T>;
  rules: OutputValidationRule<T>[];
}

export class OutputValidationSuiteGenerator {
  static generateStepOutputValidationSuite(): OutputValidationSuite<Step> {
    const schema = z.object({
      id: z.string().uuid(),
      title: z.string().min(1).max(100),
      description: z.string().min(1).max(500),
      completed: z.boolean(),
      order: z.number().int().min(1),
      prerequisites: z.array(z.string().uuid()).optional().default([]),
      nextSteps: z.array(z.string().uuid()).optional().default([]),
      progress: z.number().min(0).max(100),
      estimatedTime: z.number().min(0).optional().default(0),
    });

    const rules: OutputValidationRule<Step>[] = [
      // Format validation rules
      OutputValidationRuleBuilder.createFormatRule(
        'title_format',
        /^[A-Z][\w\s-]{0,98}[a-zA-Z0-9]$/,
        {
          description: 'Title must start with a capital letter and end with alphanumeric',
          severity: 'warning',
        }
      ),

      OutputValidationRuleBuilder.createFormatRule(
        'description_format',
        /^[A-Z].*[.!?]$/,
        {
          description: 'Description must start with a capital letter and end with punctuation',
          severity: 'warning',
        }
      ),

      // Integrity validation rules
      OutputValidationRuleBuilder.createBusinessRule(
        'prerequisites_integrity',
        (step: Step) => {
          const prerequisites = step.prerequisites || [];
          const uniquePrereqs = new Set(prerequisites);
          return uniquePrereqs.size === prerequisites.length;
        },
        {
          description: 'Prerequisites must be unique',
          severity: 'error',
        }
      ),

      // Business validation rules
      OutputValidationRuleBuilder.createBusinessRule(
        'completion_progress_consistency',
        (step: Step) => !step.completed || step.progress === 100,
        {
          description: 'Completed steps must have 100% progress',
          severity: 'error',
        }
      ),

      OutputValidationRuleBuilder.createBusinessRule(
        'estimated_time_consistency',
        (step: Step) => (step.estimatedTime || 0) <= 480, // 8 hours max
        {
          description: 'Estimated time must not exceed 8 hours',
          severity: 'warning',
        }
      ),

      // Performance validation rules
      OutputValidationRuleBuilder.createPerformanceRule(
        'step_validation_performance',
        100, // 100ms threshold
        {
          description: 'Step validation should complete within 100ms',
          severity: 'warning',
        }
      ),

      // Security validation rules
      OutputValidationRuleBuilder.createSecurityRule(
        'step_content_security',
        (step: Step) => {
          const content = `${step.title} ${step.description}`;
          return !content.includes('<script>') && !content.includes('javascript:');
        },
        {
          description: 'Step content must not contain potentially malicious scripts',
          severity: 'error',
        }
      ),
    ];

    const validator = new OutputValidator<Step>({ schema });
    validator.addRules(rules);

    return {
      name: 'Step Output Validation Suite',
      description: 'Comprehensive output validation suite for Step entities',
      validator,
      rules,
    };
  }

  static generateInteractionOutputValidationSuite(): OutputValidationSuite<UserInteraction> {
    const schema = z.object({
      stepId: z.string().uuid(),
      action: z.enum(['view', 'complete', 'start', 'abandon']),
      timestamp: z.number(),
      duration: z.number().optional(),
      metadata: z.record(z.any()).optional(),
    });

    const rules: OutputValidationRule<UserInteraction>[] = [
      // Format validation rules
      OutputValidationRuleBuilder.createFormatRule(
        'action_format',
        (interaction: UserInteraction) =>
          ['view', 'complete', 'start', 'abandon'].includes(interaction.action),
        {
          description: 'Action must be one of the allowed values',
          severity: 'error',
        }
      ),

      // Business validation rules
      OutputValidationRuleBuilder.createBusinessRule(
        'timestamp_validity',
        (interaction: UserInteraction) => interaction.timestamp <= Date.now(),
        {
          description: 'Timestamp must not be in the future',
          severity: 'error',
        }
      ),

      OutputValidationRuleBuilder.createBusinessRule(
        'duration_validity',
        (interaction: UserInteraction) =>
          !interaction.duration || interaction.duration >= 0,
        {
          description: 'Duration must be positive when present',
          severity: 'error',
        }
      ),

      // Performance validation rules
      OutputValidationRuleBuilder.createPerformanceRule(
        'interaction_validation_performance',
        50, // 50ms threshold
        {
          description: 'Interaction validation should complete within 50ms',
          severity: 'warning',
        }
      ),

      // Security validation rules
      OutputValidationRuleBuilder.createSecurityRule(
        'metadata_security',
        (interaction: UserInteraction) => {
          if (!interaction.metadata) return true;
          const metadataStr = JSON.stringify(interaction.metadata);
          return !metadataStr.includes('<script>') && !metadataStr.includes('javascript:');
        },
        {
          description: 'Metadata must not contain potentially malicious content',
          severity: 'error',
        }
      ),
    ];

    const validator = new OutputValidator<UserInteraction>({ schema });
    validator.addRules(rules);

    return {
      name: 'User Interaction Output Validation Suite',
      description: 'Comprehensive output validation suite for UserInteraction entities',
      validator,
      rules,
    };
  }

  static generateFeedbackOutputValidationSuite(): OutputValidationSuite<FeedbackData> {
    const schema = z.object({
      stepId: z.string().uuid(),
      rating: z.number().min(1).max(5),
      comment: z.string().optional(),
      userId: z.string().uuid(),
      timestamp: z.number(),
      category: z.enum(['usability', 'content', 'technical', 'general']),
      metadata: z.record(z.any()).optional(),
    });

    const rules: OutputValidationRule<FeedbackData>[] = [
      // Format validation rules
      OutputValidationRuleBuilder.createFormatRule(
        'comment_format',
        (feedback: FeedbackData) => !feedback.comment || feedback.comment.length <= 1000,
        {
          description: 'Comment must not exceed 1000 characters',
          severity: 'warning',
        }
      ),

      // Business validation rules
      OutputValidationRuleBuilder.createBusinessRule(
        'rating_comment_consistency',
        (feedback: FeedbackData) => {
          if (feedback.rating <= 2) {
            return Boolean(feedback.comment && feedback.comment.length > 0);
          }
          return true;
        },
        {
          description: 'Low ratings (1-2) must include a comment',
          severity: 'warning',
        }
      ),

      OutputValidationRuleBuilder.createBusinessRule(
        'timestamp_validity',
        (feedback: FeedbackData) => feedback.timestamp <= Date.now(),
        {
          description: 'Timestamp must not be in the future',
          severity: 'error',
        }
      ),

      // Performance validation rules
      OutputValidationRuleBuilder.createPerformanceRule(
        'feedback_validation_performance',
        75, // 75ms threshold
        {
          description: 'Feedback validation should complete within 75ms',
          severity: 'warning',
        }
      ),

      // Security validation rules
      OutputValidationRuleBuilder.createSecurityRule(
        'feedback_content_security',
        (feedback: FeedbackData) => {
          const content = feedback.comment || '';
          return !content.includes('<script>') && !content.includes('javascript:');
        },
        {
          description: 'Feedback content must not contain potentially malicious scripts',
          severity: 'error',
        }
      ),

      OutputValidationRuleBuilder.createSecurityRule(
        'metadata_security',
        (feedback: FeedbackData) => {
          if (!feedback.metadata) return true;
          const metadataStr = JSON.stringify(feedback.metadata);
          return !metadataStr.includes('<script>') && !metadataStr.includes('javascript:');
        },
        {
          description: 'Metadata must not contain potentially malicious content',
          severity: 'error',
        }
      ),
    ];

    const validator = new OutputValidator<FeedbackData>({ schema });
    validator.addRules(rules);

    return {
      name: 'Feedback Output Validation Suite',
      description: 'Comprehensive output validation suite for FeedbackData entities',
      validator,
      rules,
    };
  }
} 