import { PatternValidator } from '../PatternValidator';
import { Step, UserInteraction } from '../../../types/navigation';
import { StepFactory } from '../../factories/NavigationFactory';
import { UserInteractionFactory } from '../../factories/AnalyticsFactory';

describe('PatternValidator', () => {
  let validator: PatternValidator;
  let stepFactory: StepFactory;
  let interactionFactory: UserInteractionFactory;

  beforeEach(() => {
    validator = new PatternValidator();
    stepFactory = new StepFactory();
    interactionFactory = new UserInteractionFactory();
  });

  describe('Linear Pattern Validation', () => {
    it('should validate a correct linear pattern', () => {
      const steps = stepFactory.createMany({ count: 5 });
      const linearSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? [steps[index - 1].id] : [],
        nextSteps: index < steps.length - 1 ? [steps[index + 1].id] : [],
      }));

      const result = validator.validateLinearPattern(linearSteps);

      expect(result.valid).toBe(true);
      expect(result.pattern).toBe('linear');
      expect(result.violations).toHaveLength(0);
      expect(result.details.coverage).toBe(1);
    });

    it('should detect missing prerequisites in linear pattern', () => {
      const steps = stepFactory.createMany({ count: 5 });
      const linearSteps = steps.map(step => ({
        ...step,
        prerequisites: [],
        nextSteps: [],
      }));

      const result = validator.validateLinearPattern(linearSteps);

      expect(result.valid).toBe(false);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'missing_prerequisite',
        })
      );
    });

    it('should detect invalid next steps in linear pattern', () => {
      const steps = stepFactory.createMany({ count: 5 });
      const linearSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? [steps[index - 1].id] : [],
        nextSteps: [steps[0].id], // Invalid: pointing back to first step
      }));

      const result = validator.validateLinearPattern(linearSteps);

      expect(result.valid).toBe(false);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'invalid_next_step',
        })
      );
    });
  });

  describe('Branching Pattern Validation', () => {
    it('should validate a correct branching pattern', () => {
      const rootStep = stepFactory.create();
      const branchA = stepFactory.createMany({ count: 2 });
      const branchB = stepFactory.createMany({ count: 2 });

      const branchingSteps = [
        {
          ...rootStep,
          nextSteps: [branchA[0].id, branchB[0].id],
        },
        ...branchA.map(step => ({
          ...step,
          prerequisites: [rootStep.id],
        })),
        ...branchB.map(step => ({
          ...step,
          prerequisites: [rootStep.id],
        })),
      ];

      const result = validator.validateBranchingPattern(branchingSteps);

      expect(result.valid).toBe(true);
      expect(result.pattern).toBe('branching');
      expect(result.violations).toHaveLength(0);
      expect(result.details.coverage).toBe(1);
    });

    it('should detect missing branch points', () => {
      const steps = stepFactory.createMany({ count: 5 });
      const linearSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? [steps[index - 1].id] : [],
        nextSteps: index < steps.length - 1 ? [steps[index + 1].id] : [],
      }));

      const result = validator.validateBranchingPattern(linearSteps);

      expect(result.valid).toBe(false);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'no_branch_points',
        })
      );
    });

    it('should detect branch overlap', () => {
      const rootStep = stepFactory.create();
      const branchA = stepFactory.createMany({ count: 2 });
      const branchB = stepFactory.createMany({ count: 2 });

      const branchingSteps = [
        {
          ...rootStep,
          nextSteps: [branchA[0].id, branchB[0].id],
        },
        ...branchA.map(step => ({
          ...step,
          prerequisites: [rootStep.id, branchB[0].id], // Invalid: branch A depends on branch B
        })),
        ...branchB.map(step => ({
          ...step,
          prerequisites: [rootStep.id],
        })),
      ];

      const result = validator.validateBranchingPattern(branchingSteps);

      expect(result.valid).toBe(false);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'branch_overlap',
        })
      );
    });
  });

  describe('Concurrent Pattern Validation', () => {
    it('should validate correct concurrent interactions', () => {
      const timestamp = Date.now();
      const steps = stepFactory.createMany({ count: 3 });
      const interactions = steps.map(step =>
        interactionFactory.create({
          stepId: step.id,
          action: 'start',
          timestamp,
          concurrent: true,
        })
      );

      const result = validator.validateConcurrentPattern(interactions);

      expect(result.valid).toBe(true);
      expect(result.pattern).toBe('concurrent');
      expect(result.violations).toHaveLength(0);
      expect(result.details.coverage).toBe(1);
    });

    it('should detect missing concurrent flag', () => {
      const timestamp = Date.now();
      const steps = stepFactory.createMany({ count: 3 });
      const interactions = steps.map(step =>
        interactionFactory.create({
          stepId: step.id,
          action: 'start',
          timestamp,
          concurrent: false, // Invalid: missing concurrent flag
        })
      );

      const result = validator.validateConcurrentPattern(interactions);

      expect(result.valid).toBe(false);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'missing_concurrent_flag',
        })
      );
    });

    it('should detect duplicate step interactions', () => {
      const timestamp = Date.now();
      const step = stepFactory.create();
      const interactions = [
        interactionFactory.create({
          stepId: step.id,
          action: 'start',
          timestamp,
          concurrent: true,
        }),
        interactionFactory.create({
          stepId: step.id, // Invalid: duplicate step interaction
          action: 'complete',
          timestamp,
          concurrent: true,
        }),
      ];

      const result = validator.validateConcurrentPattern(interactions);

      expect(result.valid).toBe(false);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'duplicate_step_interaction',
        })
      );
    });
  });

  describe('Pattern Transition Validation', () => {
    it('should validate correct pattern transition', () => {
      const fromResult = {
        valid: true,
        pattern: 'linear',
        violations: [],
        details: {
          matchedRules: ['rule1'],
          failedRules: [],
          coverage: 1,
        },
      };

      const toResult = {
        valid: true,
        pattern: 'branching',
        violations: [],
        details: {
          matchedRules: ['rule2'],
          failedRules: [],
          coverage: 1,
        },
      };

      const result = validator.validatePatternTransition(
        fromResult,
        toResult,
        'branch_start'
      );

      expect(result.valid).toBe(true);
      expect(result.pattern).toBe('transition');
      expect(result.violations).toHaveLength(0);
      expect(result.details.coverage).toBe(1);
    });

    it('should detect invalid pattern states', () => {
      const fromResult = {
        valid: false,
        pattern: 'linear',
        violations: [{ type: 'error', message: 'Invalid pattern' }],
        details: {
          matchedRules: [],
          failedRules: ['rule1'],
          coverage: 0,
        },
      };

      const toResult = {
        valid: true,
        pattern: 'branching',
        violations: [],
        details: {
          matchedRules: ['rule2'],
          failedRules: [],
          coverage: 1,
        },
      };

      const result = validator.validatePatternTransition(
        fromResult,
        toResult,
        'branch_start'
      );

      expect(result.valid).toBe(false);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'invalid_pattern_state',
        })
      );
    });

    it('should detect invalid transition paths', () => {
      const fromResult = {
        valid: true,
        pattern: 'concurrent',
        violations: [],
        details: {
          matchedRules: ['rule1'],
          failedRules: [],
          coverage: 1,
        },
      };

      const toResult = {
        valid: true,
        pattern: 'branching',
        violations: [],
        details: {
          matchedRules: ['rule2'],
          failedRules: [],
          coverage: 1,
        },
      };

      const result = validator.validatePatternTransition(
        fromResult,
        toResult,
        'invalid_trigger'
      );

      expect(result.valid).toBe(false);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'invalid_transition',
        })
      );
    });
  });
}); 