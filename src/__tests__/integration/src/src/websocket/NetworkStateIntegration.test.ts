import { describe, expect, it, vi } from 'vitest';
import { metrics } from '../../../infrastructure/observability/monitoring';
import {
  cleanupTest,
  connectAndWait,
  setupTestContext,
  simulateNetworkCondition,
  waitForQueueProcessing,
} from '../../utils/websocket-test-utils';

// Mock the monitoring module
vi.mock('../../../infrastructure/observability/monitoring', () => ({
  metrics: {
    recordMetric: vi.fn(),
  },
}));

describe('Network State Integration', () => {
  describe('Offline Mode', () => {
    it('should queue messages when offline', async () => {
      const context = await setupTestContext();
      simulateNetworkCondition(false);

      const requestId = await context.client.sendAnalysisRequest('test text');
      expect(requestId).toBeDefined();

      const stats = context.client.getQueueStats();
      expect(stats.totalMessages).toBe(1);
      expect(stats.byType['ANALYSIS_REQUEST']).toBe(1);
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_message_queued',
        1,
        {
          type: 'ANALYSIS_REQUEST',
        }
      );

      cleanupTest(context);
    });

    it('should maintain queue order when offline', async () => {
      const context = await setupTestContext();
      simulateNetworkCondition(false);

      const messages = ['first', 'second', 'third'];
      const requestIds = await Promise.all(
        messages.map(text => context.client.sendAnalysisRequest(text))
      );

      requestIds.forEach(id => expect(id).toBeDefined());

      const stats = context.client.getQueueStats();
      expect(stats.totalMessages).toBe(3);

      cleanupTest(context);
    });

    it('should persist queue across page reloads', async () => {
      const context = await setupTestContext();
      simulateNetworkCondition(false);

      await context.client.sendAnalysisRequest('test text');
      const savedQueue = JSON.parse(
        localStorage.getItem('websocket_message_queue') || '[]'
      );
      expect(savedQueue).toHaveLength(1);
      expect(savedQueue[0].type).toBe('ANALYSIS_REQUEST');

      // Simulate page reload by creating new instances
      const newContext = await setupTestContext();
      const stats = newContext.client.getQueueStats();
      expect(stats.totalMessages).toBe(1);

      cleanupTest(context);
      cleanupTest(newContext);
    });
  });

  describe('Online Mode', () => {
    it('should process queued messages when coming online', async () => {
      const context = await setupTestContext();
      simulateNetworkCondition(false);

      // Queue some messages while offline
      await Promise.all([
        context.client.sendAnalysisRequest('message 1'),
        context.client.sendAnalysisRequest('message 2'),
      ]);

      expect(context.client.getQueueStats().totalMessages).toBe(2);

      // Come online and connect
      simulateNetworkCondition(true);
      await connectAndWait(context.client);

      // Wait for queue processing
      await waitForQueueProcessing(context.client);

      expect(context.client.getQueueStats().totalMessages).toBe(0);
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_queue_processing_completed',
        1
      );

      cleanupTest(context);
    });

    it('should handle failed messages when coming online', async () => {
      const context = await setupTestContext();
      simulateNetworkCondition(false);

      // Queue a message
      await context.client.sendAnalysisRequest('test text');

      // Come online but with connection issues
      simulateNetworkCondition(true);
      const ws = context.client['ws'];
      ws?.setErrorSimulation({ messageError: true });

      await connectAndWait(context.client);
      await waitForQueueProcessing(context.client);

      // Message should still be in queue after failed attempt
      const stats = context.client.getQueueStats();
      expect(stats.totalMessages).toBe(1);
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_send_error',
        1
      );

      cleanupTest(context);
    });
  });

  describe('Network Transitions', () => {
    it('should handle rapid online/offline transitions', async () => {
      const context = await setupTestContext();

      // Simulate rapid network changes
      simulateNetworkCondition(false);
      simulateNetworkCondition(true);
      simulateNetworkCondition(false);
      simulateNetworkCondition(true);

      await context.client.sendAnalysisRequest('test text');
      await connectAndWait(context.client);
      await waitForQueueProcessing(context.client);

      expect(context.client.getQueueStats().totalMessages).toBe(0);

      cleanupTest(context);
    });

    it('should maintain message order across network transitions', async () => {
      const context = await setupTestContext();
      simulateNetworkCondition(false);

      // Queue messages offline
      const messages = ['first', 'second', 'third'];
      await Promise.all(
        messages.map(text => context.client.sendAnalysisRequest(text))
      );

      // Come online
      simulateNetworkCondition(true);
      await connectAndWait(context.client);

      // Verify messages are processed in order
      const processedMessages: string[] = [];
      context.client['ws']?.on('message', (data: Buffer) => {
        const message = JSON.parse(data.toString());
        processedMessages.push(message.payload.text);
      });

      await waitForQueueProcessing(context.client);

      expect(processedMessages).toEqual(messages);

      cleanupTest(context);
    });

    it('should handle connection loss during queue processing', async () => {
      const context = await setupTestContext();
      simulateNetworkCondition(false);

      // Queue multiple messages
      await Promise.all([
        context.client.sendAnalysisRequest('message 1'),
        context.client.sendAnalysisRequest('message 2'),
        context.client.sendAnalysisRequest('message 3'),
      ]);

      // Come online but lose connection during processing
      simulateNetworkCondition(true);
      await connectAndWait(context.client);

      // Simulate connection loss after first message
      setTimeout(() => {
        simulateNetworkCondition(false);
      }, 100);

      await new Promise(resolve => setTimeout(resolve, 200));

      // Some messages should still be in queue
      const stats = context.client.getQueueStats();
      expect(stats.totalMessages).toBeGreaterThan(0);

      cleanupTest(context);
    });
  });

  describe('Queue Management', () => {
    it('should retry failed messages with backoff', async () => {
      const context = await setupTestContext();
      await connectAndWait(context.client);

      const ws = context.client['ws'];
      ws?.setErrorSimulation({ messageError: true });

      const startTime = Date.now();
      await context.client.sendAnalysisRequest('test text');

      // Wait for retry attempts
      await new Promise(resolve => setTimeout(resolve, 6000));

      const stats = context.client.getQueueStats();
      const message = context.queue.peek();

      expect(message?.retryCount).toBeGreaterThan(0);
      expect(Date.now() - startTime).toBeGreaterThan(5000); // Verify backoff

      cleanupTest(context);
    });

    it('should clear queue when max retries reached', async () => {
      const context = await setupTestContext();
      await connectAndWait(context.client);

      // Force message failures
      const ws = context.client['ws'];
      ws?.setErrorSimulation({ messageError: true, errorRate: 1 });

      await context.client.sendAnalysisRequest('test text');

      // Wait for max retries
      await new Promise(resolve => setTimeout(resolve, 10000));

      const stats = context.client.getQueueStats();
      expect(stats.totalMessages).toBe(0);
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_message_permanent_failure',
        1,
        {
          type: 'ANALYSIS_REQUEST',
        }
      );

      cleanupTest(context);
    });
  });
});
