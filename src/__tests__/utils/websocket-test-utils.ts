import { AnalysisWebSocket } from '../../infrastructure/websocket/analysisSocket';
import { MessageQueue } from '../../infrastructure/websocket/messageQueue';
import { WebSocketMessage } from '../../infrastructure/websocket/types';
import { WebSocket } from '../../__mocks__/websocket';

export interface TestContext {
  client: AnalysisWebSocket;
  queue: MessageQueue;
  ws?: WebSocket;
}

export const TEST_URL = 'ws://localhost:8081';

export async function setupTestContext(): Promise<TestContext> {
  const client = new AnalysisWebSocket(TEST_URL);
  const queue = new MessageQueue();

  return {
    client,
    queue,
  };
}

export async function connectAndWait(client: AnalysisWebSocket): Promise<void> {
  client.connect();
  await new Promise<void>(resolve => client.on('connected', resolve));
}

export function createTestMessage(
  type: string,
  payload: unknown = {}
): Partial<WebSocketMessage> {
  return {
    type,
    payload,
    timestamp: Date.now(),
  };
}

export function simulateNetworkCondition(online: boolean): void {
  Object.defineProperty(window.navigator, 'onLine', {
    writable: true,
    value: online,
  });
  window.dispatchEvent(new Event(online ? 'online' : 'offline'));
}

export function simulateWebSocketError(
  ws: WebSocket,
  options: {
    connectionError?: boolean;
    messageError?: boolean;
    disconnectAfter?: number;
    errorRate?: number;
  }
): void {
  ws.setErrorSimulation(options);
}

export function waitForQueueProcessing(
  client: AnalysisWebSocket
): Promise<void> {
  return new Promise(resolve => {
    const checkQueue = () => {
      const stats = client.getQueueStats();
      if (stats.totalMessages === 0) {
        resolve();
      } else {
        setTimeout(checkQueue, 100);
      }
    };
    checkQueue();
  });
}

export function cleanupTest(context: TestContext): void {
  context.client.dispose();
  context.queue.dispose();
}

export function mockLocalStorage() {
  const store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value.toString();
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach(key => delete store[key]);
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    store,
  };
}

export function mockMetrics() {
  return {
    recordMetric: vi.fn(),
  };
}

export async function sendTestMessage(
  client: AnalysisWebSocket,
  text: string = 'test text',
  options?: { maxTokens?: number; temperature?: number }
): Promise<string> {
  return client.sendAnalysisRequest(text, options);
}

export function createQueuedMessage(
  type: string = 'ANALYSIS_REQUEST',
  retryCount: number = 0
) {
  return {
    type,
    payload: { text: 'test' },
    id: '123',
    timestamp: Date.now(),
    retryCount,
  };
}

export function simulateMessageResponse(
  ws: WebSocket,
  message: WebSocketMessage
) {
  ws.emit('message', Buffer.from(JSON.stringify(message)));
}

export function simulateServerError(
  ws: WebSocket,
  code: string,
  message: string
) {
  simulateMessageResponse(ws, {
    type: 'ANALYSIS_ERROR',
    payload: { code, message },
    id: '123',
    timestamp: Date.now(),
  });
}

export function simulateProgress(
  ws: WebSocket,
  progress: number,
  stage: string
) {
  simulateMessageResponse(ws, {
    type: 'ANALYSIS_PROGRESS',
    payload: { progress, stage },
    id: '123',
    timestamp: Date.now(),
  });
}

export function simulateCompletion(ws: WebSocket, result: unknown) {
  simulateMessageResponse(ws, {
    type: 'ANALYSIS_COMPLETE',
    payload: result,
    id: '123',
    timestamp: Date.now(),
  });
}
