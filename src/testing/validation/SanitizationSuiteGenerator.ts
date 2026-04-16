import { Sanitizer, SanitizationRule } from './Sanitizer';
import { SanitizerFactory } from './Sanitizer';
import { Step, UserInteraction, FeedbackData } from '../../types/navigation';

export interface SanitizationSuite<T> {
  name: string;
  description: string;
  sanitizer: Sanitizer<T>;
  rules: SanitizationRule<T>[];
}

export class SanitizationSuiteGenerator {
  static generateStepSanitizationSuite(): SanitizationSuite<Step> {
    const rules: SanitizationRule<Step>[] = [
      // String sanitization rules
      SanitizerFactory.createStringRule('title', {
        trim: true,
        maxLength: 100,
        replacePattern: { pattern: /\s+/g, replacement: ' ' },
      }),

      SanitizerFactory.createStringRule('description', {
        trim: true,
        maxLength: 500,
        replacePattern: { pattern: /\s+/g, replacement: ' ' },
      }),

      // Number sanitization rules
      SanitizerFactory.createNumberRule('progress', {
        min: 0,
        max: 100,
        round: true,
      }),

      SanitizerFactory.createNumberRule('estimatedTime', {
        min: 0,
        max: 480, // 8 hours
        round: true,
      }),

      SanitizerFactory.createNumberRule('order', {
        min: 1,
        round: true,
      }),

      // Array sanitization rules
      SanitizerFactory.createArrayRule('prerequisites', {
        unique: true,
        filter: (id: string) => typeof id === 'string' && id.length > 0,
      }),

      SanitizerFactory.createArrayRule('nextSteps', {
        unique: true,
        filter: (id: string) => typeof id === 'string' && id.length > 0,
      }),

      // Custom sanitization rules
      SanitizerFactory.createCustomRule<Step>(
        'boolean_sanitizer',
        (step: Step) => ({
          ...step,
          completed: Boolean(step.completed),
        }),
        'Ensures completed is a boolean value'
      ),
    ];

    const sanitizer = new Sanitizer<Step>();
    sanitizer.addRules(rules);

    return {
      name: 'Step Sanitization Suite',
      description: 'Comprehensive sanitization suite for Step entities',
      sanitizer,
      rules,
    };
  }

  static generateInteractionSanitizationSuite(): SanitizationSuite<UserInteraction> {
    const rules: SanitizationRule<UserInteraction>[] = [
      // String sanitization rules
      SanitizerFactory.createStringRule('stepId', {
        trim: true,
      }),

      // Number sanitization rules
      SanitizerFactory.createNumberRule('timestamp', {
        max: Date.now(),
        round: true,
      }),

      SanitizerFactory.createNumberRule('duration', {
        min: 0,
        round: true,
      }),

      // Object sanitization rules
      SanitizerFactory.createObjectRule('metadata', {
        allowedKeys: ['browser', 'platform', 'screenSize', 'error', 'errorType'],
        defaultValues: { timestamp: Date.now() },
      }),

      // Custom sanitization rules
      SanitizerFactory.createCustomRule<UserInteraction>(
        'action_sanitizer',
        (interaction: UserInteraction) => ({
          ...interaction,
          action: ['view', 'complete', 'start', 'abandon'].includes(interaction.action)
            ? interaction.action
            : 'view',
        }),
        'Ensures action is a valid value'
      ),
    ];

    const sanitizer = new Sanitizer<UserInteraction>();
    sanitizer.addRules(rules);

    return {
      name: 'User Interaction Sanitization Suite',
      description: 'Comprehensive sanitization suite for UserInteraction entities',
      sanitizer,
      rules,
    };
  }

  static generateFeedbackSanitizationSuite(): SanitizationSuite<FeedbackData> {
    const rules: SanitizationRule<FeedbackData>[] = [
      // String sanitization rules
      SanitizerFactory.createStringRule('stepId', {
        trim: true,
      }),

      SanitizerFactory.createStringRule('userId', {
        trim: true,
      }),

      SanitizerFactory.createStringRule('comment', {
        trim: true,
        maxLength: 1000,
        replacePattern: { pattern: /\s+/g, replacement: ' ' },
      }),

      // Number sanitization rules
      SanitizerFactory.createNumberRule('rating', {
        min: 1,
        max: 5,
        round: true,
      }),

      SanitizerFactory.createNumberRule('timestamp', {
        max: Date.now(),
        round: true,
      }),

      // Object sanitization rules
      SanitizerFactory.createObjectRule('metadata', {
        allowedKeys: ['timeSpent', 'attempts', 'completion', 'sentiment'],
        transform: (metadata: any) => ({
          ...metadata,
          timeSpent: metadata.timeSpent ? Math.max(0, Math.round(metadata.timeSpent)) : 0,
          attempts: metadata.attempts ? Math.max(1, Math.round(metadata.attempts)) : 1,
          completion: metadata.completion
            ? Math.min(100, Math.max(0, Math.round(metadata.completion)))
            : 0,
        }),
      }),

      // Custom sanitization rules
      SanitizerFactory.createCustomRule<FeedbackData>(
        'category_sanitizer',
        (feedback: FeedbackData) => ({
          ...feedback,
          category: ['usability', 'content', 'technical', 'general'].includes(feedback.category)
            ? feedback.category
            : 'general',
        }),
        'Ensures category is a valid value'
      ),

      SanitizerFactory.createCustomRule<FeedbackData>(
        'low_rating_comment_sanitizer',
        (feedback: FeedbackData) => ({
          ...feedback,
          comment:
            feedback.rating <= 2 && !feedback.comment
              ? 'No comment provided for low rating'
              : feedback.comment,
        }),
        'Ensures low ratings have a comment'
      ),
    ];

    const sanitizer = new Sanitizer<FeedbackData>();
    sanitizer.addRules(rules);

    return {
      name: 'Feedback Sanitization Suite',
      description: 'Comprehensive sanitization suite for FeedbackData entities',
      sanitizer,
      rules,
    };
  }
} 