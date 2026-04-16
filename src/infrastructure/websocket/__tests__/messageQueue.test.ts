import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { metrics } from '../../observability/monitoring';
import { MessageQueue } from '../messageQueue';
import { WebSocketMessage } from '../types';

vi.mock('../../observability/monitoring');

describe('MessageQueue', () => {
  let queue: MessageQueue;
  const mockMessage: Omit<WebSocketMessage, 'id' | 'timestamp'> = {
    type: 'ANALYSIS_REQUEST',
    payload: { text: 'test message' },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    queue = new MessageQueue();
  });

  afterEach(() => {
    queue.dispose();
    localStorage.clear();
  });

  describe('enqueue', () => {
    it('should add message to queue and return id', () => {
      const id = queue.enqueue(mockMessage);

      expect(id).toBeDefined();
      expect(typeof id).toBe('string');
      expect(queue.getStats().totalMessages).toBe(1);
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_queue_size',
        1
      );
    });

    it('should save queue to localStorage', () => {
      queue.enqueue(mockMessage);

      const saved = localStorage.getItem('websocket_message_queue');
      expect(saved).toBeDefined();

      const parsed = JSON.parse(saved!);
      expect(parsed).toHaveLength(1);
      expect(parsed[0].type).toBe(mockMessage.type);
    });
  });

  describe('dequeue', () => {
    it('should remove and return first message', () => {
      const id = queue.enqueue(mockMessage);
      const message = queue.dequeue();

      expect(message?.id).toBe(id);
      expect(queue.getStats().totalMessages).toBe(0);
    });

    it('should return undefined when queue is empty', () => {
      const message = queue.dequeue();
      expect(message).toBeUndefined();
    });

    it('should update localStorage after dequeue', () => {
      queue.enqueue(mockMessage);
      queue.dequeue();

      const saved = localStorage.getItem('websocket_message_queue');
      expect(JSON.parse(saved!)).toHaveLength(0);
    });
  });

  describe('peek', () => {
    it('should return first message without removing it', () => {
      const id = queue.enqueue(mockMessage);
      const message = queue.peek();

      expect(message?.id).toBe(id);
      expect(queue.getStats().totalMessages).toBe(1);
    });

    it('should return undefined when queue is empty', () => {
      const message = queue.peek();
      expect(message).toBeUndefined();
    });
  });

  describe('getStats', () => {
    it('should return correct queue statistics', () => {
      queue.enqueue({ ...mockMessage, type: 'ANALYSIS_REQUEST' });
      queue.enqueue({ ...mockMessage, type: 'ANALYSIS_PROGRESS' });
      queue.enqueue({ ...mockMessage, type: 'ANALYSIS_REQUEST' });

      const stats = queue.getStats();
      expect(stats.totalMessages).toBe(3);
      expect(stats.byType).toEqual({
        ANALYSIS_REQUEST: 2,
        ANALYSIS_PROGRESS: 1,
      });
    });
  });

  describe('markMessageFailed', () => {
    it('should increment retry count and schedule retry', async () => {
      vi.useFakeTimers();
      const id = queue.enqueue(mockMessage);
      queue.markMessageFailed(id);

      const message = queue.peek();
      expect(message?.retryCount).toBe(1);
      expect(message?.lastAttempt).toBeDefined();

      // Fast-forward past retry delay
      await vi.runAllTimersAsync();

      // Message should still be in queue after first retry
      expect(queue.getStats().totalMessages).toBe(1);
      vi.useRealTimers();
    });

    it('should remove message after max retries', () => {
      const id = queue.enqueue(mockMessage);

      // Simulate max retries
      for (let i = 0; i < 3; i++) {
        queue.markMessageFailed(id);
      }

      expect(queue.getStats().totalMessages).toBe(0);
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_message_permanent_failure',
        1,
        expect.any(Object)
      );
    });
  });

  describe('clear', () => {
    it('should remove all messages', () => {
      queue.enqueue(mockMessage);
      queue.enqueue(mockMessage);
      queue.clear();

      expect(queue.getStats().totalMessages).toBe(0);
      expect(localStorage.getItem('websocket_message_queue')).toBe('[]');
    });
  });

  describe('persistence', () => {
    it('should load queue from localStorage on initialization', () => {
      const savedQueue = [
        {
          ...mockMessage,
          id: 'test-id',
          timestamp: Date.now(),
          retryCount: 0,
        },
      ];
      localStorage.setItem(
        'websocket_message_queue',
        JSON.stringify(savedQueue)
      );

      const newQueue = new MessageQueue();
      expect(newQueue.getStats().totalMessages).toBe(1);
    });

    it('should handle invalid localStorage data', () => {
      localStorage.setItem('websocket_message_queue', 'invalid json');

      const newQueue = new MessageQueue();
      expect(newQueue.getStats().totalMessages).toBe(0);
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_queue_load_failed',
        1
      );
    });
  });

  describe('online/offline handling', () => {
    it('should handle online event', () => {
      window.dispatchEvent(new Event('online'));
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_connection_restored',
        1
      );
    });

    it('should handle offline event', () => {
      window.dispatchEvent(new Event('offline'));
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_connection_lost',
        1
      );
    });
  });
});
