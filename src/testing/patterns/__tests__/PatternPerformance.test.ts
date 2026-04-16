import { PatternPerformance } from '../PatternPerformance';
import { StepFactory } from '../../factories/NavigationFactory';
import { UserInteractionFactory } from '../../factories/AnalyticsFactory';

describe('PatternPerformance', () => {
  let performance: PatternPerformance;
  let stepFactory: StepFactory;
  let interactionFactory: UserInteractionFactory;

  beforeEach(() => {
    performance = new PatternPerformance();
    stepFactory = new StepFactory();
    interactionFactory = new UserInteractionFactory();
  });

  describe('Performance Measurement', () => {
    it('should measure performance metrics for simple pattern', async () => {
      const steps = stepFactory.createMany({ count: 5 });
      const linearSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? [steps[index - 1].id] : [],
        nextSteps: index < steps.length - 1 ? [steps[index + 1].id] : [],
      }));

      const interactions = steps.map(step =>
        interactionFactory.create({
          stepId: step.id,
          action: 'complete',
          timestamp: Date.now() + steps.indexOf(step) * 1000,
        })
      );

      const result = await performance.measurePerformance(linearSteps, interactions);

      expect(result.metrics).toBeDefined();
      expect(result.metrics.validationTime).toBeLessThan(1000);
      expect(result.metrics.memoryUsage).toBeLessThan(50 * 1024 * 1024);
      expect(result.metrics.patternComplexity).toBeLessThan(100);
      expect(result.metrics.interactionDensity).toBeLessThan(10);
      expect(result.violations).toHaveLength(0);
    });

    it('should detect performance violations for complex pattern', async () => {
      const steps = stepFactory.createMany({ count: 50 });
      const complexSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? steps.slice(0, index).map(s => s.id) : [],
        nextSteps: index < steps.length - 1 ? steps.slice(index + 1).map(s => s.id) : [],
      }));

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

      const result = await performance.measurePerformance(complexSteps, interactions, {
        patternComplexity: 50,
        interactionDensity: 5,
      });

      expect(result.violations.length).toBeGreaterThan(0);
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'pattern_complexity_exceeded',
        })
      );
      expect(result.violations).toContainEqual(
        expect.objectContaining({
          type: 'interaction_density_exceeded',
        })
      );
    });
  });

  describe('Pattern Complexity Calculation', () => {
    it('should calculate complexity for linear pattern', async () => {
      const steps = stepFactory.createMany({ count: 5 });
      const linearSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? [steps[index - 1].id] : [],
        nextSteps: index < steps.length - 1 ? [steps[index + 1].id] : [],
      }));

      const result = await performance.measurePerformance(linearSteps, []);

      expect(result.metrics.patternComplexity).toBeLessThan(50);
      expect(result.recommendations).toHaveLength(0);
    });

    it('should calculate complexity for branching pattern', async () => {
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

      const result = await performance.measurePerformance(branchingSteps, []);

      expect(result.metrics.patternComplexity).toBeGreaterThan(20);
      expect(result.metrics.patternComplexity).toBeLessThan(100);
    });
  });

  describe('Interaction Density Calculation', () => {
    it('should calculate density for sequential interactions', async () => {
      const steps = stepFactory.createMany({ count: 5 });
      const interactions = steps.map((step, index) =>
        interactionFactory.create({
          stepId: step.id,
          action: 'complete',
          timestamp: Date.now() + index * 1000,
        })
      );

      const result = await performance.measurePerformance(steps, interactions);

      expect(result.metrics.interactionDensity).toBeLessThan(5);
      expect(result.recommendations).toHaveLength(0);
    });

    it('should calculate density for concurrent interactions', async () => {
      const steps = stepFactory.createMany({ count: 5 });
      const interactions = steps.flatMap(step =>
        Array.from({ length: 3 }, () =>
          interactionFactory.create({
            stepId: step.id,
            action: 'view',
            timestamp: Date.now(),
            concurrent: true,
          })
        )
      );

      const result = await performance.measurePerformance(steps, interactions);

      expect(result.metrics.interactionDensity).toBeGreaterThan(5);
      expect(result.recommendations).toContainEqual(
        expect.objectContaining({
          type: 'interaction_optimization',
        })
      );
    });
  });

  describe('Performance Recommendations', () => {
    it('should generate recommendations for high pattern complexity', async () => {
      const steps = stepFactory.createMany({ count: 20 });
      const complexSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? steps.slice(0, index).map(s => s.id) : [],
        nextSteps: index < steps.length - 1 ? steps.slice(index + 1).map(s => s.id) : [],
      }));

      const result = await performance.measurePerformance(complexSteps, []);

      expect(result.recommendations).toContainEqual(
        expect.objectContaining({
          type: 'pattern_optimization',
          priority: 'medium',
        })
      );
    });

    it('should generate recommendations for high resource utilization', async () => {
      const steps = stepFactory.createMany({ count: 50 });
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

      const result = await performance.measurePerformance(steps, interactions, {
        resourceUtilization: {
          cpu: 60,
          memory: 60,
        },
      });

      expect(result.recommendations).toContainEqual(
        expect.objectContaining({
          type: 'resource_optimization',
          priority: 'high',
        })
      );
    });

    it('should prioritize recommendations based on impact', async () => {
      const steps = stepFactory.createMany({ count: 30 });
      const complexSteps = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? steps.slice(0, index).map(s => s.id) : [],
        nextSteps: index < steps.length - 1 ? steps.slice(index + 1).map(s => s.id) : [],
      }));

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

      const result = await performance.measurePerformance(complexSteps, interactions, {
        patternComplexity: 50,
        interactionDensity: 5,
        resourceUtilization: {
          cpu: 70,
          memory: 70,
        },
      });

      const recommendations = result.recommendations;
      const highPriorityRecs = recommendations.filter(r => r.priority === 'high');
      const mediumPriorityRecs = recommendations.filter(r => r.priority === 'medium');

      expect(highPriorityRecs.length).toBeGreaterThan(0);
      expect(mediumPriorityRecs.length).toBeGreaterThan(0);
      expect(highPriorityRecs[0].estimatedImpact.improvement).toBeGreaterThan(
        mediumPriorityRecs[0].estimatedImpact.improvement
      );
    });
  });
}); 