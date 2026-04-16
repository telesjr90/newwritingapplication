import { TestRunner } from '../../TestRunner';
import { StepFactory } from '../../factories/NavigationFactory';
import { UserInteractionFactory } from '../../factories/AnalyticsFactory';
import { store } from '../../../store';
import { updateStep, updateProgress } from '../../../slices/navigationSlice';
import { trackInteraction } from '../../../slices/analyticsSlice';

describe('Real-time Updates Integration', () => {
  let runner: TestRunner;

  beforeEach(() => {
    runner = new TestRunner();
    store.dispatch({ type: 'RESET_STATE' });
  });

  describe('Update Propagation', () => {
    it('should propagate step updates in real-time', async () => {
      // Set up test data
      const stepFactory = new StepFactory();
      const step = stepFactory.createOne();
      store.dispatch(updateStep(step));

      // Set up update listeners
      const updatePromise = runner.listenForUpdates(step.id);
      const progressUpdates = [25, 50, 75, 100];

      // Trigger updates
      for (const progress of progressUpdates) {
        await store.dispatch(updateProgress({ stepId: step.id, progress }));
      }

      // Verify update propagation
      const updates = await updatePromise;
      expect(updates).toHaveLength(progressUpdates.length);
      expect(updates.map(u => u.progress)).toEqual(progressUpdates);
    });

    it('should handle rapid updates efficiently', async () => {
      // Set up test data
      const stepFactory = new StepFactory();
      const step = stepFactory.createOne();
      store.dispatch(updateStep(step));

      // Generate rapid updates
      const updates = Array.from({ length: 100 }, (_, i) => ({
        stepId: step.id,
        progress: i % 100,
        timestamp: Date.now() + i,
      }));

      // Measure update performance
      const startTime = performance.now();
      await Promise.all(
        updates.map(update => store.dispatch(updateProgress(update)))
      );
      const endTime = performance.now();

      // Verify performance
      expect(endTime - startTime).toBeLessThan(1000); // Should process 100 updates in under 1s
      const finalState = store.getState();
      expect(finalState.navigation.steps[step.id].progress).toBe(99);
    });

    it('should maintain update order under load', async () => {
      // Set up test data
      const stepFactory = new StepFactory();
      const steps = stepFactory.createMany({ count: 5 });

      // Set up update tracking
      const updateTracker = runner.trackUpdates();

      // Generate ordered updates for each step
      const updatePromises = steps.flatMap(step =>
        Array.from({ length: 10 }, (_, i) => ({
          stepId: step.id,
          progress: i * 10,
          sequence: i,
          timestamp: Date.now() + i,
        }))
      );

      // Shuffle updates to simulate out-of-order arrival
      const shuffledUpdates = [...updatePromises].sort(() => Math.random() - 0.5);

      // Process updates
      await Promise.all(
        shuffledUpdates.map(update => store.dispatch(updateProgress(update)))
      );

      // Verify update order
      const processedUpdates = await updateTracker.getProcessedUpdates();
      steps.forEach(step => {
        const stepUpdates = processedUpdates.filter(u => u.stepId === step.id);
        const sequences = stepUpdates.map(u => u.sequence);
        expect(sequences).toEqual([...sequences].sort((a, b) => a - b));
      });
    });
  });

  describe('Real-time Analytics', () => {
    it('should track user interactions in real-time', async () => {
      // Set up test data
      const interactionFactory = new UserInteractionFactory();
      const analyticsTracker = runner.trackAnalytics();

      // Generate and track interactions
      const interactions = interactionFactory.createMany({ count: 10 });
      const trackingPromises = interactions.map(interaction =>
        store.dispatch(trackInteraction(interaction))
      );

      // Wait for tracking to complete
      await Promise.all(trackingPromises);

      // Verify real-time analytics
      const metrics = await analyticsTracker.getMetrics();
      expect(metrics.totalInteractions).toBe(interactions.length);
      expect(metrics.lastUpdate).toBeGreaterThan(Date.now() - 1000);
    });

    it('should aggregate metrics in real-time', async () => {
      // Set up analytics tracking
      const analyticsTracker = runner.trackAnalytics();

      // Generate interaction stream
      const interactionStream = runner.generateInteractionStream({
        duration: 1000, // 1 second
        frequency: 10, // 10 interactions per second
      });

      // Process interaction stream
      await runner.processInteractionStream(interactionStream);

      // Verify real-time aggregation
      const metrics = await analyticsTracker.getMetrics();
      expect(metrics.totalInteractions).toBeGreaterThanOrEqual(10);
      expect(metrics.averageFrequency).toBeCloseTo(10, 1);
    });
  });

  describe('Synchronization', () => {
    it('should synchronize state across components', async () => {
      // Set up test components
      const components = await runner.createTestComponents(['navigation', 'analytics', 'feedback']);
      const stepFactory = new StepFactory();
      const step = stepFactory.createOne();

      // Update state through different components
      await components.navigation.updateStep(step);
      await components.analytics.trackProgress(step.id, 50);
      await components.feedback.submitRating(step.id, 5);

      // Verify synchronized state
      const states = await Promise.all(
        components.map(component => component.getState())
      );

      // All components should have the same step data
      states.forEach(state => {
        expect(state.navigation.steps[step.id]).toBeDefined();
        expect(state.navigation.steps[step.id].progress).toBe(50);
        expect(state.analytics.ratings[step.id]).toBe(5);
      });
    });

    it('should handle concurrent component updates', async () => {
      // Set up test components
      const components = await runner.createTestComponents(['navigation', 'analytics']);
      const stepFactory = new StepFactory();
      const step = stepFactory.createOne();

      // Simulate concurrent updates
      const updatePromises = [
        components.navigation.updateStep(step),
        components.navigation.updateProgress(step.id, 30),
        components.analytics.trackProgress(step.id, 60),
      ];

      // Process updates in parallel
      await Promise.all(updatePromises);

      // Verify final state
      const states = await Promise.all(
        components.map(component => component.getState())
      );

      // All components should converge to the same state
      states.forEach(state => {
        expect(state.navigation.steps[step.id].progress).toBe(60);
      });
    });
  });
}); 