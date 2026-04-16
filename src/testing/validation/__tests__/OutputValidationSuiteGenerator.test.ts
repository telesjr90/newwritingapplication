import { OutputValidationSuiteGenerator } from '../OutputValidationSuiteGenerator';
import { Step, UserInteraction, FeedbackData } from '../../../types/navigation';

describe('OutputValidationSuiteGenerator', () => {
  describe('generateStepOutputValidationSuite', () => {
    it('should generate a validation suite for Step entities', () => {
      const suite = OutputValidationSuiteGenerator.generateStepOutputValidationSuite();

      expect(suite.name).toBe('Step Output Validation Suite');
      expect(suite.validator).toBeDefined();
      expect(suite.rules.length).toBeGreaterThan(0);

      // Test validation with valid data
      const validStep: Step = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        title: 'Test Step',
        description: 'This is a test step.',
        completed: false,
        order: 1,
        prerequisites: [],
        nextSteps: [],
        progress: 0,
        estimatedTime: 30,
      };

      return expect(suite.validator.validate(validStep)).resolves.toMatchObject({
        valid: true,
      });
    });

    it('should detect invalid Step data', () => {
      const suite = OutputValidationSuiteGenerator.generateStepOutputValidationSuite();

      const invalidStep = {
        id: 'not-a-uuid',
        title: '', // Empty title
        description: 'Test',
        completed: false,
        order: 0, // Invalid order
        prerequisites: ['not-a-uuid'],
        nextSteps: [],
        progress: 150, // Invalid progress
        estimatedTime: -1, // Invalid time
      };

      return expect(suite.validator.validate(invalidStep as Step)).resolves.toMatchObject({
        valid: false,
      });
    });
  });

  describe('generateInteractionOutputValidationSuite', () => {
    it('should generate a validation suite for UserInteraction entities', () => {
      const suite = OutputValidationSuiteGenerator.generateInteractionOutputValidationSuite();

      expect(suite.name).toBe('User Interaction Output Validation Suite');
      expect(suite.validator).toBeDefined();
      expect(suite.rules.length).toBeGreaterThan(0);

      // Test validation with valid data
      const validInteraction: UserInteraction = {
        stepId: '123e4567-e89b-12d3-a456-426614174000',
        action: 'view',
        timestamp: Date.now(),
        duration: 60,
        metadata: { source: 'test' },
      };

      return expect(suite.validator.validate(validInteraction)).resolves.toMatchObject({
        valid: true,
      });
    });

    it('should detect invalid UserInteraction data', () => {
      const suite = OutputValidationSuiteGenerator.generateInteractionOutputValidationSuite();

      const invalidInteraction = {
        stepId: 'not-a-uuid',
        action: 'invalid-action',
        timestamp: Date.now() + 1000000,
        duration: -1,
        metadata: { malicious: '<script>alert("xss")</script>' },
      };

      return expect(suite.validator.validate(invalidInteraction as unknown as UserInteraction)).resolves.toMatchObject({
        valid: false,
      });
    });
  });

  describe('generateFeedbackOutputValidationSuite', () => {
    it('should generate a validation suite for FeedbackData entities', () => {
      const suite = OutputValidationSuiteGenerator.generateFeedbackOutputValidationSuite();

      expect(suite.name).toBe('Feedback Output Validation Suite');
      expect(suite.validator).toBeDefined();
      expect(suite.rules.length).toBeGreaterThan(0);

      // Test validation with valid data
      const validFeedback: FeedbackData = {
        stepId: '123e4567-e89b-12d3-a456-426614174000',
        rating: 4,
        comment: 'Great step!',
        userId: '987fcdeb-51a2-43d7-9012-345678901234',
        timestamp: Date.now(),
        category: 'usability',
        metadata: { browser: 'test' },
      };

      return expect(suite.validator.validate(validFeedback)).resolves.toMatchObject({
        valid: true,
      });
    });

    it('should detect invalid FeedbackData data', () => {
      const suite = OutputValidationSuiteGenerator.generateFeedbackOutputValidationSuite();

      const invalidFeedback = {
        stepId: 'not-a-uuid',
        rating: 6,
        comment: 'x'.repeat(1001),
        userId: 'not-a-uuid',
        timestamp: Date.now() + 1000000,
        category: 'invalid-category',
        metadata: { malicious: '<script>alert("xss")</script>' },
      };

      return expect(suite.validator.validate(invalidFeedback as unknown as FeedbackData)).resolves.toMatchObject({
        valid: false,
      });
    });

    it('should enforce comment requirement for low ratings', () => {
      const suite = OutputValidationSuiteGenerator.generateFeedbackOutputValidationSuite();

      const lowRatingNoComment: FeedbackData = {
        stepId: '123e4567-e89b-12d3-a456-426614174000',
        rating: 2,
        userId: '987fcdeb-51a2-43d7-9012-345678901234',
        timestamp: Date.now(),
        category: 'usability',
      };

      return expect(suite.validator.validate(lowRatingNoComment)).resolves.toMatchObject({
        valid: false,
        warnings: expect.arrayContaining([
          expect.objectContaining({
            rule: 'rating_comment_consistency',
          }),
        ]),
      });
    });
  });
}); 