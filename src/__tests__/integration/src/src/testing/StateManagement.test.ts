import { TestRunner } from '../../TestRunner';
import { StepFactory } from '../../factories/NavigationFactory';
import { UserInteractionFactory } from '../../factories/AnalyticsFactory';
import { store } from '../../../store';
import { updateStep, completeStep, updateProgress } from '../../../slices/navigationSlice';
import { trackInteraction } from '../../../slices/analyticsSlice';

describe('State Management Integration', () => {
  let runner: TestRunner;

  beforeEach(() => {
    runner = new TestRunner();
    store.dispatch({ type: 'RESET_STATE' });
  });

  describe('Navigation State', () => {
    it('should synchronize step updates across components', async () => {
      // Generate test data
      const stepFactory = new StepFactory();
      const step = stepFactory.createOne();

      // Update step through different paths
      store.dispatch(updateStep(step));
      await runner.simulateComponentUpdate(step.id, { progress: 50 });
      store.dispatch(updateProgress({ stepId: step.id, progress: 75 }));

      // Verify state consistency
      const state = store.getState();
      const updatedStep = state.navigation.steps[step.id];

      expect(updatedStep).toBeDefined();
      expect(updatedStep.progress).toBe(75);
      expect(state.navigation.lastUpdate).toBeGreaterThan(0);
    });

    it('should handle concurrent step modifications', async () => {
      // Generate test data
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 3 });

      // Simulate concurrent updates
      const updatePromises = steps.map(step =>
        Promise.all([
          store.dispatch(updateStep(step)),
          runner.simulateComponentUpdate(step.id, { progress: 30 }),
          store.dispatch(updateProgress({ stepId: step.id, progress: 60 })),
        ])
      );

      await Promise.all(updatePromises);

      // Verify state consistency
      const state = store.getState();
      steps.forEach(step => {
        const updatedStep = state.navigation.steps[step.id];
        expect(updatedStep).toBeDefined();
        expect(updatedStep.progress).toBe(60);
      });
    });

    it('should maintain step dependencies during updates', async () => {
      // Generate test data
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 5 });

      // Create dependency chain
      const dependencyChain = steps.map((step, index) => ({
        ...step,
        prerequisites: index > 0 ? [steps[index - 1].id] : [],
      }));

      // Update steps
      for (const step of dependencyChain) {
        store.dispatch(updateStep(step));
      }

      // Complete steps in order
      for (const step of dependencyChain) {
        await store.dispatch(completeStep(step.id));
      }

      // Verify dependency integrity
      const state = store.getState();
      dependencyChain.forEach((step, index) => {
        const updatedStep = state.navigation.steps[step.id];
        expect(updatedStep.completed).toBe(true);
        if (index > 0) {
          const prerequisite = state.navigation.steps[steps[index - 1].id];
          expect(prerequisite.completed).toBe(true);
        }
      });
    });
  });

  describe('Analytics State', () => {
    it('should track user interactions consistently', async () => {
      // Generate test data
      const interactionFactory = new UserInteractionFactory();
      const interactions = interactionFactory.createMany({ count: 10 });

      // Track interactions through different paths
      const trackingPromises = interactions.map(interaction =>
        Promise.all([
          store.dispatch(trackInteraction(interaction)),
          runner.simulateUserAction(interaction),
        ])
      );

      await Promise.all(trackingPromises);

      // Verify analytics state
      const state = store.getState();
      expect(Object.keys(state.analytics.interactions)).toHaveLength(
        interactions.length
      );
      expect(state.analytics.metrics.totalInteractions).toBe(interactions.length);
    });

    it('should maintain interaction order', async () => {
      // Generate sequential interactions
      const interactionFactory = new UserInteractionFactory();
      const interactions = Array.from({ length: 5 }, (_, i) =>
        interactionFactory.createOne({
          timestamp: Date.now() + i * 1000,
          sequence: i,
        })
      );

      // Track interactions in reverse order
      for (const interaction of interactions.reverse()) {
        await store.dispatch(trackInteraction(interaction));
      }

      // Verify interaction order
      const state = store.getState();
      const storedInteractions = Object.values(state.analytics.interactions);
      const timestamps = storedInteractions.map(i => i.timestamp);
      expect(timestamps).toEqual([...timestamps].sort((a, b) => a - b));
    });

    it('should aggregate metrics correctly', async () => {
      // Generate test data
      const interactionFactory = new UserInteractionFactory();
      const interactions = interactionFactory.createMany({
        count: 20,
        config: {
          actions: ['view', 'complete', 'start'],
          durations: [30, 60, 90],
        },
      });

      // Track interactions
      for (const interaction of interactions) {
        await store.dispatch(trackInteraction(interaction));
      }

      // Verify metrics
      const state = store.getState();
      const metrics = state.analytics.metrics;

      expect(metrics.totalInteractions).toBe(20);
      expect(metrics.averageDuration).toBeGreaterThan(0);
      expect(Object.keys(metrics.actionCounts)).toHaveLength(3);
    });
  });

  describe('State Persistence', () => {
    it('should persist and restore state correctly', async () => {
      // Generate initial state
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 5 });

      // Update state
      for (const step of steps) {
        store.dispatch(updateStep(step));
      }

      // Persist state
      const persistedState = await runner.persistState();

      // Reset store
      store.dispatch({ type: 'RESET_STATE' });
      expect(store.getState().navigation.steps).toEqual({});

      // Restore state
      await runner.restoreState(persistedState);

      // Verify restored state
      const restoredState = store.getState();
      expect(Object.keys(restoredState.navigation.steps)).toHaveLength(
        steps.length
      );
      steps.forEach(step => {
        expect(restoredState.navigation.steps[step.id]).toEqual(step);
      });
    });

    it('should handle state migrations', async () => {
      // Generate old format state
      const oldState = {
        navigation: {
          steps: {},
          version: '1.0.0',
        },
        analytics: {
          interactions: {},
          version: '1.0.0',
        },
      };

      // Add test data in old format
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 3 });
      steps.forEach(step => {
        oldState.navigation.steps[step.id] = {
          ...step,
          _format: 'v1',
        };
      });

      // Restore and migrate state
      await runner.restoreState(oldState);

      // Verify migrated state
      const migratedState = store.getState();
      expect(migratedState.navigation.version).toBe('2.0.0');
      steps.forEach(step => {
        const migratedStep = migratedState.navigation.steps[step.id];
        expect(migratedStep._format).toBe('v2');
        expect(migratedStep).toHaveProperty('metadata');
      });
    });
  });
}); 