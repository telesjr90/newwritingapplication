import { TestRunner } from '../../TestRunner';
import { StepFactory } from '../../factories/NavigationFactory';
import { UserInteractionFactory } from '../../factories/AnalyticsFactory';
import { PatternValidator } from '../PatternValidator';
import { Step, UserInteraction } from '../../../types/navigation';

describe('Cross-Pattern Behavior', () => {
  let runner: TestRunner;
  let validator: PatternValidator;

  beforeEach(() => {
    runner = new TestRunner();
    validator = new PatternValidator();
  });

  describe('Navigation and Interaction Pattern Correlation', () => {
    it('should validate step progression matches interaction sequence', async () => {
      // Create linear step sequence
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 5 });
      const linearSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? [steps[index - 1].id] : [],
        nextSteps: index < steps.length - 1 ? [steps[index + 1].id] : [],
      }));

      // Create matching interaction sequence
      const interactionFactory = new UserInteractionFactory();
      const interactions = steps.map(step =>
        interactionFactory.create({
          stepId: step.id,
          action: 'complete',
          timestamp: Date.now() + steps.indexOf(step) * 1000,
        })
      );

      // Validate cross-pattern behavior
      const result = await runner.validateCrossPatternBehavior({
        steps: linearSteps,
        interactions,
        expectedPatterns: {
          navigation: 'linear',
          interaction: 'sequential',
        },
      });

      expect(result.valid).toBe(true);
      expect(result.correlations.sequenceMatch).toBe(true);
      expect(result.violations).toHaveLength(0);
    });

    it('should detect sequence mismatch between steps and interactions', async () => {
      // Create linear step sequence
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 5 });
      const linearSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? [steps[index - 1].id] : [],
        nextSteps: index < steps.length - 1 ? [steps[index + 1].id] : [],
      }));

      // Create mismatched interaction sequence
      const interactionFactory = new UserInteractionFactory();
      const interactions = steps.reverse().map(step =>
        interactionFactory.create({
          stepId: step.id,
          action: 'complete',
          timestamp: Date.now() + steps.indexOf(step) * 1000,
        })
      );

      // Validate cross-pattern behavior
      const result = await runner.validateCrossPatternBehavior({
        steps: linearSteps,
        interactions,
        expectedPatterns: {
          navigation: 'linear',
          interaction: 'sequential',
        },
      });

      expect(result.valid).toBe(false);
      expect(result.correlations.sequenceMatch).toBe(false);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'sequence_mismatch',
        })
      );
    });
  });

  describe('Pattern Transition Validation', () => {
    it('should validate pattern transitions', async () => {
      // Create branching step sequence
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

      // Create interaction sequence with pattern transition
      const interactionFactory = new UserInteractionFactory();
      const interactions = [
        // Sequential interactions for root step
        interactionFactory.create({
          stepId: rootStep.id,
          action: 'complete',
          timestamp: Date.now(),
        }),
        // Concurrent interactions for branches
        ...branchA.map(step =>
          interactionFactory.create({
            stepId: step.id,
            action: 'start',
            timestamp: Date.now() + 1000,
            concurrent: true,
          })
        ),
        ...branchB.map(step =>
          interactionFactory.create({
            stepId: step.id,
            action: 'start',
            timestamp: Date.now() + 1000,
            concurrent: true,
          })
        ),
      ];

      // Validate pattern transitions
      const result = await runner.validatePatternTransitions({
        steps: branchingSteps,
        interactions,
        transitions: [
          {
            from: { type: 'navigation', pattern: 'linear' },
            to: { type: 'interaction', pattern: 'concurrent' },
            trigger: 'branch_start',
          },
        ],
      });

      expect(result.valid).toBe(true);
      expect(result.transitions).toHaveLength(1);
      expect(result.violations).toHaveLength(0);
    });

    it('should detect invalid pattern transitions', async () => {
      // Create linear step sequence
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 5 });
      const linearSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? [steps[index - 1].id] : [],
        nextSteps: index < steps.length - 1 ? [steps[index + 1].id] : [],
      }));

      // Create interaction sequence with invalid transition
      const interactionFactory = new UserInteractionFactory();
      const interactions = steps.map((step, index) =>
        interactionFactory.create({
          stepId: step.id,
          action: index === 2 ? 'concurrent_start' : 'complete',
          timestamp: Date.now() + index * 1000,
          concurrent: index === 2,
        })
      );

      // Validate pattern transitions
      const result = await runner.validatePatternTransitions({
        steps: linearSteps,
        interactions,
        transitions: [
          {
            from: { type: 'navigation', pattern: 'linear' },
            to: { type: 'interaction', pattern: 'sequential' },
            trigger: 'step_complete',
          },
        ],
      });

      expect(result.valid).toBe(false);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'invalid_transition',
          details: expect.objectContaining({
            expectedPattern: 'sequential',
            actualPattern: 'concurrent',
          }),
        })
      );
    });
  });

  describe('Pattern Performance Impact', () => {
    it('should measure cross-pattern performance impact', async () => {
      // Create complex step sequence
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 50 });
      const complexSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? steps.slice(0, index).map(s => s.id) : [],
        nextSteps: index < steps.length - 1 ? steps.slice(index + 1).map(s => s.id) : [],
      }));

      // Create matching interaction sequence
      const interactionFactory = new UserInteractionFactory();
      const interactions = steps.flatMap(step =>
        Array.from({ length: 5 }, () =>
          interactionFactory.create({
            stepId: step.id,
            action: 'view',
            timestamp: Date.now(),
            concurrent: true,
          })
        )
      );

      // Measure performance impact
      const result = await runner.measurePatternPerformance({
        steps: complexSteps,
        interactions,
        patterns: ['complex', 'concurrent'],
      });

      expect(result.valid).toBe(true);
      expect(result.performance.validationTime).toBeLessThan(2000);
      expect(result.performance.memoryUsage).toBeLessThan(50 * 1024 * 1024); // 50MB
      expect(result.performance.patternImpact).toBeDefined();
    });

    it('should detect performance degradation from pattern combinations', async () => {
      // Create large branching step sequence
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 100 });
      const branchingSteps = steps.map((step, index) => ({
        ...step,
        nextSteps: index < steps.length - 1
          ? [steps[index + 1].id, steps[Math.min(index + 2, steps.length - 1)].id]
          : [],
      }));

      // Create high-frequency interaction sequence
      const interactionFactory = new UserInteractionFactory();
      const interactions = steps.flatMap(step =>
        Array.from({ length: 10 }, () =>
          interactionFactory.create({
            stepId: step.id,
            action: 'view',
            timestamp: Date.now(),
            concurrent: true,
          })
        )
      );

      // Measure performance impact
      const result = await runner.measurePatternPerformance({
        steps: branchingSteps,
        interactions,
        patterns: ['branching', 'concurrent'],
        thresholds: {
          validationTime: 1000,
          memoryUsage: 25 * 1024 * 1024, // 25MB
        },
      });

      expect(result.performance.thresholdsExceeded).toBe(true);
      expect(result.recommendations).toContainEqual(
        expect.objectContaining({
          type: 'performance_optimization',
          severity: 'warning',
        })
      );
    });
  });
}); 