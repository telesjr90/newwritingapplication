import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WebSocket } from 'ws';
import { metrics } from '../../observability/monitoring';
import { AnalysisWebSocket } from '../analysisSocket';
import { MessageQueue } from '../messageQueue';

// Mock dependencies
vi.mock('ws');
vi.mock('../../observability/monitoring');
vi.mock('../messageQueue');

describe('AnalysisWebSocket', () => {
  let socket: AnalysisWebSocket;
  const mockUrl = 'ws://localhost:8080';

  beforeEach(() => {
    vi.clearAllMocks();
    socket = new AnalysisWebSocket(mockUrl);
  });

  afterEach(() => {
    socket.dispose();
  });

  describe('connect', () => {
    it('should establish WebSocket connection', () => {
      socket.connect();
      expect(WebSocket).toHaveBeenCalledWith(mockUrl);
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_connection_attempt',
        1
      );
    });

    it('should handle successful connection', () => {
      socket.connect();
      const ws = vi.mocked(WebSocket).mock.instances[0];

      // Simulate connection success
      ws.emit('open');

      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_connected',
        1
      );
    });

    it('should handle connection errors', () => {
      socket.connect();
      const ws = vi.mocked(WebSocket).mock.instances[0];

      // Simulate connection error
      const error = new Error('Connection failed');
      ws.emit('error', error);

      expect(metrics.recordMetric).toHaveBeenCalledWith('websocket_error', 1);
    });
  });

  describe('sendAnalysisRequest', () => {
    it('should send analysis request when connected', async () => {
      socket.connect();
      const ws = vi.mocked(WebSocket).mock.instances[0];
      ws.readyState = WebSocket.OPEN;

      const text = 'Sample text';
      const options = { maxTokens: 100 };

      const messageId = await socket.sendAnalysisRequest(text, options);

      expect(messageId).toBeDefined();
      expect(ws.send).toHaveBeenCalled();
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_message_sent',
        1,
        expect.any(Object)
      );
    });

    it('should queue message when not connected', async () => {
      socket.connect();
      const ws = vi.mocked(WebSocket).mock.instances[0];
      ws.readyState = WebSocket.CLOSED;

      const text = 'Sample text';
      const messageId = await socket.sendAnalysisRequest(text);

      expect(messageId).toBeDefined();
      expect(MessageQueue.prototype.enqueue).toHaveBeenCalled();
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_message_queued',
        1,
        expect.any(Object)
      );
    });
  });

  describe('message handling', () => {
    it('should handle analysis progress message', () => {
      socket.connect();
      const ws = vi.mocked(WebSocket).mock.instances[0];

      const progressHandler = vi.fn();
      socket.on('progress', progressHandler);

      const message = {
        type: 'ANALYSIS_PROGRESS',
        payload: { progress: 50, stage: 'processing' },
        timestamp: Date.now(),
        id: 'test-id',
      };

      ws.emit('message', JSON.stringify(message));

      expect(progressHandler).toHaveBeenCalledWith(message.payload);
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_message_received',
        1,
        expect.any(Object)
      );
    });

    it('should handle analysis complete message', () => {
      socket.connect();
      const ws = vi.mocked(WebSocket).mock.instances[0];

      const completeHandler = vi.fn();
      socket.on('complete', completeHandler);

      const message = {
        type: 'ANALYSIS_COMPLETE',
        payload: { result: 'analysis data' },
        timestamp: Date.now(),
        id: 'test-id',
      };

      ws.emit('message', JSON.stringify(message));

      expect(completeHandler).toHaveBeenCalledWith(message.payload);
    });

    it('should handle analysis error message', () => {
      socket.connect();
      const ws = vi.mocked(WebSocket).mock.instances[0];

      const errorHandler = vi.fn();
      socket.on('error', errorHandler);

      const message = {
        type: 'ANALYSIS_ERROR',
        payload: { code: 'ERROR_CODE', message: 'Analysis failed' },
        timestamp: Date.now(),
        id: 'test-id',
      };

      ws.emit('message', JSON.stringify(message));

      expect(errorHandler).toHaveBeenCalledWith(expect.any(Error));
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_analysis_error',
        1,
        { code: 'ERROR_CODE' }
      );
    });

    it('should handle invalid message format', () => {
      socket.connect();
      const ws = vi.mocked(WebSocket).mock.instances[0];

      ws.emit('message', 'invalid json');

      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_message_parse_error',
        1
      );
    });
  });

  describe('reconnection', () => {
    it('should attempt reconnection on close', () => {
      socket.connect();
      const ws = vi.mocked(WebSocket).mock.instances[0];

      // Simulate connection close
      ws.emit('close');

      expect(metrics.recordMetric).toHaveBeenCalledWith('websocket_closed', 1);
      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_reconnect_attempt',
        1,
        expect.any(Object)
      );
    });

    it('should stop reconnecting after max attempts', () => {
      socket.connect();
      const ws = vi.mocked(WebSocket).mock.instances[0];

      // Simulate multiple connection closes
      for (let i = 0; i < 6; i++) {
        ws.emit('close');
      }

      expect(metrics.recordMetric).toHaveBeenCalledWith(
        'websocket_max_reconnect_attempts',
        1
      );
    });
  });

  describe('message queue', () => {
    it('should process queued messages when connection is restored', () => {
      socket.connect();
      const ws = vi.mocked(WebSocket).mock.instances[0];

      // Simulate queued message
      const queuedMessage = {
        type: 'ANALYSIS_REQUEST',
        payload: { text: 'queued text' },
        timestamp: Date.now(),
        id: 'queued-id',
      };

      vi.mocked(MessageQueue.prototype.peek).mockReturnValueOnce(queuedMessage);

      // Simulate connection restoration
      ws.emit('open');

      expect(ws.send).toHaveBeenCalled();
      expect(MessageQueue.prototype.dequeue).toHaveBeenCalled();
    });
  });
});
