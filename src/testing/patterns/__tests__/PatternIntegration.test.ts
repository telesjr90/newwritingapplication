import { TestRunner } from '../../TestRunner';
import { StepFactory } from '../../factories/NavigationFactory';
import { UserInteractionFactory } from '../../factories/AnalyticsFactory';
import { OutputValidationSuiteGenerator } from '../../validation/OutputValidationSuiteGenerator';
import { OutputValidationRunner } from '../../validation/OutputValidationRunner';
import { Step, UserInteraction } from '../../../types/navigation';

describe('Pattern Integration', () => {
  let runner: TestRunner;
  let validationRunner: OutputValidationRunner;

  beforeEach(() => {
    runner = new TestRunner();
    validationRunner = new OutputValidationRunner();
  });

  describe('Navigation Patterns', () => {
    it('should validate linear progression pattern', async () => {
      // Create a linear sequence of steps
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 5 });
      const linearSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? [steps[index - 1].id] : [],
        nextSteps: index < steps.length - 1 ? [steps[index + 1].id] : [],
      }));

      // Validate pattern
      const result = await runner.validateNavigationPattern(linearSteps, 'linear');

      expect(result.valid).toBe(true);
      expect(result.pattern).toBe('linear');
      expect(result.violations).toHaveLength(0);
    });

    it('should validate branching pattern', async () => {
      // Create a branching sequence of steps
      const stepFactory = new StepFactory();
      const rootStep = stepFactory.create();
      const branchA = stepFactory.createMany({ count: 2 });
      const branchB = stepFactory.createMany({ count: 2 });

      const branchingSteps = [
        {
          ...rootStep,
          nextSteps: [branchA[0].id, branchB[0].id],
        },
        ...branchA.map(step => ({ ...step, prerequisites: [rootStep.id] })),
        ...branchB.map(step => ({ ...step, prerequisites: [rootStep.id] })),
      ];

      // Validate pattern
      const result = await runner.validateNavigationPattern(branchingSteps, 'branching');

      expect(result.valid).toBe(true);
      expect(result.pattern).toBe('branching');
      expect(result.violations).toHaveLength(0);
    });

    it('should detect circular dependencies', async () => {
      // Create steps with circular dependencies
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 3 });
      const circularSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: [steps[(index + 2) % 3].id],
        nextSteps: [steps[(index + 1) % 3].id],
      }));

      // Validate pattern
      const result = await runner.validateNavigationPattern(circularSteps, 'linear');

      expect(result.valid).toBe(false);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'circular_dependency',
        })
      );
    });
  });

  describe('Interaction Patterns', () => {
    it('should validate sequential interaction pattern', async () => {
      // Create sequential interactions
      const interactionFactory = new UserInteractionFactory();
      const interactions = Array.from({ length: 5 }, (_, i) =>
        interactionFactory.create({
          timestamp: Date.now() + i * 1000,
          sequence: i,
        })
      );

      // Validate pattern
      const result = await runner.validateInteractionPattern(interactions, 'sequential');

      expect(result.valid).toBe(true);
      expect(result.pattern).toBe('sequential');
      expect(result.violations).toHaveLength(0);
    });

    it('should validate concurrent interaction pattern', async () => {
      // Create concurrent interactions
      const interactionFactory = new UserInteractionFactory();
      const interactions = Array.from({ length: 5 }, () =>
        interactionFactory.create({
          timestamp: Date.now(),
          concurrent: true,
        })
      );

      // Validate pattern
      const result = await runner.validateInteractionPattern(interactions, 'concurrent');

      expect(result.valid).toBe(true);
      expect(result.pattern).toBe('concurrent');
      expect(result.violations).toHaveLength(0);
    });

    it('should detect out-of-order interactions', async () => {
      // Create out-of-order interactions
      const interactionFactory = new UserInteractionFactory();
      const interactions = Array.from({ length: 5 }, (_, i) =>
        interactionFactory.create({
          timestamp: Date.now() - i * 1000, // Reverse order
          sequence: i,
        })
      );

      // Validate pattern
      const result = await runner.validateInteractionPattern(interactions, 'sequential');

      expect(result.valid).toBe(false);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'sequence_violation',
        })
      );
    });
  });

  describe('Pattern Performance', () => {
    it('should validate pattern performance under load', async () => {
      // Generate test data
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 100 });
      const linearSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? [steps[index - 1].id] : [],
        nextSteps: index < steps.length - 1 ? [steps[index + 1].id] : [],
      }));

      // Measure pattern validation performance
      const startTime = performance.now();
      const result = await runner.validateNavigationPattern(linearSteps, 'linear');
      const endTime = performance.now();

      expect(result.valid).toBe(true);
      expect(endTime - startTime).toBeLessThan(1000); // Should validate 100 steps in under 1s
    });

    it('should handle complex pattern validation efficiently', async () => {
      // Generate complex test data
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 50 });
      const complexSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? steps.slice(0, index).map(s => s.id) : [],
        nextSteps: index < steps.length - 1 ? steps.slice(index + 1).map(s => s.id) : [],
      }));

      // Measure pattern validation performance
      const startTime = performance.now();
      const result = await runner.validateNavigationPattern(complexSteps, 'complex');
      const endTime = performance.now();

      expect(result.valid).toBe(true);
      expect(endTime - startTime).toBeLessThan(2000); // Should validate complex pattern in under 2s
    });
  });

  describe('Pattern Security', () => {
    it('should validate pattern security constraints', async () => {
      // Create steps with security constraints
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 5 });
      const secureSteps = steps.map(step => ({
        ...step,
        securityLevel: 'high',
        requiredRoles: ['admin'],
        accessPatterns: ['authenticated', 'authorized'],
      }));

      // Validate security patterns
      const result = await runner.validateSecurityPatterns(secureSteps);

      expect(result.valid).toBe(true);
      expect(result.securityViolations).toHaveLength(0);
      expect(result.accessPatternValidation).toBe('passed');
    });

    it('should detect security pattern violations', async () => {
      // Create steps with security violations
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 5 });
      const insecureSteps = steps.map(step => ({
        ...step,
        securityLevel: 'low',
        requiredRoles: [],
        accessPatterns: ['public'],
      }));

      // Validate security patterns
      const result = await runner.validateSecurityPatterns(insecureSteps);

      expect(result.valid).toBe(false);
      expect(result.securityViolations).toContainEqual(
        expect.objectContaining({
          type: 'insufficient_security',
        })
      );
    });
  });
}); 