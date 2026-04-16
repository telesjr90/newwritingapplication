import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { metrics } from '../../../infrastructure/observability/monitoring';
import { AnalysisWebSocket } from '../../../infrastructure/websocket/analysisSocket';
import { MessageQueue } from '../../../infrastructure/websocket/messageQueue';
import { WebSocket } from '../../../__mocks__/websocket';

// Mock the monitoring module
vi.mock('../../../infrastructure/observability/monitoring', () => ({
  metrics: {
    recordMetric: vi.fn(),
  },
}));

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

// Mock navigator.onLine
Object.defineProperty(window.navigator, 'onLine', {
  writable: true,
  value: true,
});

interface TestContext {
  client: AnalysisWebSocket;
  queue: MessageQueue;
}

describe('WebSocket Integration', () => {
  let context: TestContext;
  const TEST_URL = 'ws://localhost:8081';

  beforeEach(() => {
    // Reset mocks
    vi.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue(null);
    window.navigator.onLine = true;

    // Setup test context
    context = {
      client: new AnalysisWebSocket(TEST_URL),
      queue: new MessageQueue(),
    };
  });

  afterEach(() => {
    context.client.dispose();
    context.queue.dispose();
  });

  describe('Connection Management', () => {
    it('should connect successfully', done => {
      context.client.on('connected', () => {
        expect(context.client.isConnected()).toBe(true);
        expect(metrics.recordMetric).toHaveBeenCalledWith(
          'websocket_connected',
          1
        );
        done();
      });

      context.client.connect();
    });

    it('should handle connection errors', done => {
      const ws = context.client['ws'] as WebSocket;
      ws.setErrorSimulation({ connectionError: true });

      context.client.on('error', error => {
        expect(error.message).toBe('Simulated connection error');
        expect(metrics.recordMetric).toHaveBeenCalledWith('websocket_error', 1);
        done();
      });

      context.client.connect();
    });

    it('should attempt reconnection on disconnect', done => {
      const ws = context.client['ws'] as WebSocket;
      ws.setErrorSimulation({ disconnectAfter: 100 });

      let reconnectAttempts = 0;
      context.client.on('error', () => {
        reconnectAttempts++;
        if (reconnectAttempts === context.client['maxReconnectAttempts']) {
          expect(metrics.recordMetric).toHaveBeenCalledWith(
            'websocket_max_reconnect_attempts',
            1
          );
          done();
        }
      });

      context.client.connect();
    });
  });

  describe('Message Handling', () => {
    it('should send analysis request successfully', async () => {
      context.client.connect();
      await new Promise(resolve => context.client.on('connected', resolve));

      const requestId = await context.client.sendAnalysisRequest('test text');
      expect(requestId).toBeDefined();
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_message_sent',
        1,
        {
          type: 'ANALYSIS_REQUEST',
        }
      );
    });

    it('should queue messages when disconnected', async () => {
      const requestId = await context.client.sendAnalysisRequest('test text');
      expect(requestId).toBeDefined();
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_message_queued',
        1,
        {
          type: 'ANALYSIS_REQUEST',
        }
      );

      const stats = context.client.getQueueStats();
      expect(stats.totalMessages).toBe(1);
      expect(stats.byType['ANALYSIS_REQUEST']).toBe(1);
    });

    it('should process queued messages after reconnection', done => {
      // Queue a message
      context.client.sendAnalysisRequest('test text').then(requestId => {
        expect(requestId).toBeDefined();

        // Connect and wait for queue processing
        context.client.on('connected', () => {
          setTimeout(() => {
            const stats = context.client.getQueueStats();
            expect(stats.totalMessages).toBe(0);
            expect(metrics.recordMetric).toHaveBeenCalledWith(
              'websocket_queue_processing_completed',
              1
            );
            done();
          }, 200);
        });

        context.client.connect();
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid messages', done => {
      context.client.connect();
      context.client.on('connected', () => {
        const ws = context.client['ws'] as WebSocket;
        ws.emit('message', Buffer.from('invalid json'));

        expect(metrics.recordMetric).toHaveBeenCalledWith(
          'websocket_message_parse_error',
          1
        );
        done();
      });
    });

    it('should handle message send errors', async () => {
      context.client.connect();
      await new Promise(resolve => context.client.on('connected', resolve));

      const ws = context.client['ws'] as WebSocket;
      ws.setErrorSimulation({ messageError: true });

      const requestId = await context.client.sendAnalysisRequest('test text');
      expect(requestId).toBeDefined();
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_message_queued',
        1,
        {
          type: 'ANALYSIS_REQUEST',
        }
      );
    });
  });

  describe('Queue Persistence', () => {
    it('should restore queue from localStorage', () => {
      const savedQueue = [
        {
          type: 'ANALYSIS_REQUEST',
          payload: { text: 'test' },
          id: '123',
          timestamp: Date.now(),
          retryCount: 0,
        },
      ];
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(savedQueue));

      const queue = new MessageQueue();
      const stats = queue.getStats();
      expect(stats.totalMessages).toBe(1);
      expect(stats.byType['ANALYSIS_REQUEST']).toBe(1);
    });

    it('should persist queue to localStorage', () => {
      const queue = new MessageQueue();
      queue.enqueue({
        type: 'ANALYSIS_REQUEST',
        payload: { text: 'test' },
      });

      expect(mockLocalStorage.setItem).toHaveBeenCalled();
      const savedQueue = JSON.parse(mockLocalStorage.setItem.mock.calls[0][1]);
      expect(savedQueue).toHaveLength(1);
      expect(savedQueue[0].type).toBe('ANALYSIS_REQUEST');
    });
  });

  describe('Network State', () => {
    it('should handle offline state', async () => {
      window.navigator.onLine = false;
      window.dispatchEvent(new Event('offline'));

      const requestId = await context.client.sendAnalysisRequest('test text');
      expect(requestId).toBeDefined();
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_connection_lost',
        1
      );

      const stats = context.client.getQueueStats();
      expect(stats.totalMessages).toBe(1);
    });

    it('should resume processing on online', done => {
      window.navigator.onLine = false;
      context.client.sendAnalysisRequest('test text').then(() => {
        window.navigator.onLine = true;
        window.dispatchEvent(new Event('online'));

        setTimeout(() => {
          expect(metrics.recordMetric).toHaveBeenCalledWith(
            'websocket_connection_restored',
            1
          );
          done();
        }, 200);
      });
    });
  });
});
