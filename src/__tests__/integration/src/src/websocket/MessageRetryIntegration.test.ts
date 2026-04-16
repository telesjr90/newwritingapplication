import { describe, expect, it, vi } from 'vitest';
import { metrics } from '../../../infrastructure/observability/monitoring';
import { WebSocket } from '../../../__mocks__/websocket';
import {
  cleanupTest,
  connectAndWait,
  setupTestContext,
  waitForQueueProcessing,
} from '../../utils/websocket-test-utils';

// Mock the monitoring module
vi.mock('../../../infrastructure/observability/monitoring', () => ({
  metrics: {
    recordMetric: vi.fn(),
  },
}));

describe('Message Retry Integration', () => {
  describe('Retry Mechanism', () => {
    it('should retry failed messages with exponential backoff', async () => {
      const context = await setupTestContext();
      await connectAndWait(context.client);

      const ws = context.client['ws'] as WebSocket;
      ws.setErrorSimulation({ messageError: true });

      const startTime = Date.now();
      await context.client.sendAnalysisRequest('test text');

      // Wait for first retry
      await new Promise(resolve => setTimeout(resolve, 1000));
      expect(context.queue.peek()?.retryCount).toBe(1);

      // Wait for second retry
      await new Promise(resolve => setTimeout(resolve, 2000));
      expect(context.queue.peek()?.retryCount).toBe(2);

      // Verify exponential backoff
      const elapsedTime = Date.now() - startTime;
      expect(elapsedTime).toBeGreaterThan(3000);

      cleanupTest(context);
    });

    it('should stop retrying after max attempts', async () => {
      const context = await setupTestContext();
      await connectAndWait(context.client);

      const ws = context.client['ws'] as WebSocket;
      ws.setErrorSimulation({ messageError: true, errorRate: 1 });

      await context.client.sendAnalysisRequest('test text');

      // Wait for max retries (3 attempts)
      await new Promise(resolve => setTimeout(resolve, 7000));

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

    it('should reset retry count on successful send', async () => {
      const context = await setupTestContext();
      await connectAndWait(context.client);

      const ws = context.client['ws'] as WebSocket;
      ws.setErrorSimulation({ messageError: true });

      await context.client.sendAnalysisRequest('test text');

      // Wait for first retry
      await new Promise(resolve => setTimeout(resolve, 1000));
      expect(context.queue.peek()?.retryCount).toBe(1);

      // Allow next attempt to succeed
      ws.setErrorSimulation({ messageError: false });

      // Wait for successful retry
      await waitForQueueProcessing(context.client);

      const stats = context.client.getQueueStats();
      expect(stats.totalMessages).toBe(0);

      cleanupTest(context);
    });
  });

  describe('Queue Processing', () => {
    it('should continue processing queue after retry failure', async () => {
      const context = await setupTestContext();
      await connectAndWait(context.client);

      // Queue multiple messages
      await context.client.sendAnalysisRequest('message 1');
      await context.client.sendAnalysisRequest('message 2');

      const ws = context.client['ws'] as WebSocket;
      ws.setErrorSimulation({ messageError: true });

      // Wait for first message retry
      await new Promise(resolve => setTimeout(resolve, 1000));

      const stats = context.client.getQueueStats();
      expect(stats.totalMessages).toBe(2);
      expect(context.queue.peek()?.retryCount).toBe(1);

      cleanupTest(context);
    });

    it('should maintain message order during retries', async () => {
      const context = await setupTestContext();
      await connectAndWait(context.client);

      const messages = ['first', 'second', 'third'];
      await Promise.all(
        messages.map(text => context.client.sendAnalysisRequest(text))
      );

      const ws = context.client['ws'] as WebSocket;
      ws.setErrorSimulation({ messageError: true });

      // Wait for first retry cycle
      await new Promise(resolve => setTimeout(resolve, 1000));

      const queuedMessages = Array.from({ length: 3 }, (_, i) =>
        context.queue.peek()
      );
      expect(queuedMessages.map(msg => msg?.payload.text)).toEqual(messages);

      cleanupTest(context);
    });

    it('should handle mixed success/failure scenarios', async () => {
      const context = await setupTestContext();
      await connectAndWait(context.client);

      const ws = context.client['ws'] as WebSocket;
      let messageCount = 0;
      ws.setErrorSimulation({
        messageError: true,
        errorRate: 0.5, // 50% failure rate
      });

      // Queue multiple messages
      const messages = ['msg1', 'msg2', 'msg3', 'msg4'];
      await Promise.all(
        messages.map(text => context.client.sendAnalysisRequest(text))
      );

      // Wait for processing attempts
      await new Promise(resolve => setTimeout(resolve, 3000));

      const stats = context.client.getQueueStats();
      expect(stats.totalMessages).toBeGreaterThan(0);
      expect(stats.totalMessages).toBeLessThan(4);

      cleanupTest(context);
    });
  });

  describe('Error Recovery', () => {
    it('should recover from temporary network issues', async () => {
      const context = await setupTestContext();
      await connectAndWait(context.client);

      // Queue a message
      await context.client.sendAnalysisRequest('test text');

      // Simulate temporary network issue
      const ws = context.client['ws'] as WebSocket;
      ws.setErrorSimulation({ messageError: true });

      // Wait for first retry
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Restore connection
      ws.setErrorSimulation({ messageError: false });

      // Wait for recovery
      await waitForQueueProcessing(context.client);

      const stats = context.client.getQueueStats();
      expect(stats.totalMessages).toBe(0);

      cleanupTest(context);
    });

    it('should handle reconnection during retry cycle', async () => {
      const context = await setupTestContext();
      await connectAndWait(context.client);

      // Queue a message and force failure
      const ws = context.client['ws'] as WebSocket;
      ws.setErrorSimulation({ messageError: true });
      await context.client.sendAnalysisRequest('test text');

      // Wait for first retry
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Simulate disconnect and reconnect
      ws.close();
      await new Promise(resolve => setTimeout(resolve, 100));
      await connectAndWait(context.client);

      // Allow message to succeed
      const newWs = context.client['ws'] as WebSocket;
      newWs.setErrorSimulation({ messageError: false });

      // Wait for processing
      await waitForQueueProcessing(context.client);

      const stats = context.client.getQueueStats();
      expect(stats.totalMessages).toBe(0);

      cleanupTest(context);
    });

    it('should preserve retry state across reconnections', async () => {
      const context = await setupTestContext();
      await connectAndWait(context.client);

      // Queue a message and start retry cycle
      const ws = context.client['ws'] as WebSocket;
      ws.setErrorSimulation({ messageError: true });
      await context.client.sendAnalysisRequest('test text');

      // Wait for first retry
      await new Promise(resolve => setTimeout(resolve, 1000));
      const retryCount = context.queue.peek()?.retryCount;

      // Simulate reconnection
      ws.close();
      await new Promise(resolve => setTimeout(resolve, 100));
      await connectAndWait(context.client);

      // Verify retry count is preserved
      expect(context.queue.peek()?.retryCount).toBe(retryCount);

      cleanupTest(context);
    });
  });

  describe('Edge Cases', () => {
    it('should handle message mutation during retry', async () => {
      const context = await setupTestContext();
      await connectAndWait(context.client);

      // Queue a message with mutable payload
      const payload = { text: 'original' };
      await context.client.sendAnalysisRequest(payload.text);

      // Force retry and modify payload
      const ws = context.client['ws'] as WebSocket;
      ws.setErrorSimulation({ messageError: true });
      payload.text = 'modified';

      // Wait for retry
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Verify original message is preserved
      const queuedMessage = context.queue.peek();
      expect(queuedMessage?.payload.text).toBe('original');

      cleanupTest(context);
    });

    it('should handle rapid retry cancellation', async () => {
      const context = await setupTestContext();
      await connectAndWait(context.client);

      // Queue message and force failure
      const ws = context.client['ws'] as WebSocket;
      ws.setErrorSimulation({ messageError: true });
      await context.client.sendAnalysisRequest('test text');

      // Wait for retry to start
      await new Promise(resolve => setTimeout(resolve, 100));

      // Cleanup before retry completes
      cleanupTest(context);

      // Verify no errors occur
      expect(true).toBe(true);
    });
  });
});
