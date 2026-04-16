import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '../../../components/error/ErrorBoundary';
import { AnalysisWebSocket } from '../../../infrastructure/websocket/analysisSocket';
import { WebSocket } from '../../../__mocks__/websocket';
import {
  cleanupTest,
  connectAndWait,
  setupTestContext,
  simulateServerError,
  simulateWebSocketError,
} from '../../utils/websocket-test-utils';

// Mock the monitoring module
vi.mock('../../../infrastructure/observability/monitoring', () => ({
  metrics: {
    recordMetric: vi.fn(),
  },
}));

describe('WebSocket Error Boundary Integration', () => {
  const TestComponent = ({ client }: { client: AnalysisWebSocket }) => {
    return (
      <ErrorBoundary>
        <div>
          <button onClick={() => client.connect()}>Connect</button>
          <button onClick={() => client.sendAnalysisRequest('test')}>
            Send Request
          </button>
        </div>
      </ErrorBoundary>
    );
  };

  it('should handle WebSocket connection errors', async () => {
    const context = await setupTestContext();
    const ws = context.client['ws'] as WebSocket;
    simulateWebSocketError(ws, { connectionError: true });

    render(<TestComponent client={context.client} />);

    const connectButton = screen.getByText('Connect');
    connectButton.click();

    await waitFor(() => {
      expect(screen.getByText(/Error:/)).toBeInTheDocument();
      expect(
        screen.getByText(/Simulated connection error/)
      ).toBeInTheDocument();
    });

    cleanupTest(context);
  });

  it('should handle server-side errors', async () => {
    const context = await setupTestContext();
    const ws = context.client['ws'] as WebSocket;

    render(<TestComponent client={context.client} />);
    await connectAndWait(context.client);

    simulateServerError(
      ws,
      'ANALYSIS_FAILED',
      'Analysis failed due to server error'
    );

    await waitFor(() => {
      expect(screen.getByText(/Error:/)).toBeInTheDocument();
      expect(
        screen.getByText(/Analysis failed due to server error/)
      ).toBeInTheDocument();
    });

    cleanupTest(context);
  });

  it('should handle message validation errors', async () => {
    const context = await setupTestContext();
    const ws = context.client['ws'] as WebSocket;

    render(<TestComponent client={context.client} />);
    await connectAndWait(context.client);

    // Simulate invalid message format
    ws.emit(
      'message',
      Buffer.from(
        JSON.stringify({
          type: 'UNKNOWN_TYPE',
          payload: {},
          timestamp: Date.now(),
          id: '123',
        })
      )
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Unknown message type received/)
      ).toBeInTheDocument();
    });

    cleanupTest(context);
  });

  it('should handle network disconnection', async () => {
    const context = await setupTestContext();
    const ws = context.client['ws'] as WebSocket;
    simulateWebSocketError(ws, { disconnectAfter: 100 });

    render(<TestComponent client={context.client} />);
    await connectAndWait(context.client);

    await waitFor(() => {
      expect(screen.getByText(/WebSocket closed/)).toBeInTheDocument();
    });

    cleanupTest(context);
  });

  it('should handle message send failures', async () => {
    const context = await setupTestContext();
    const ws = context.client['ws'] as WebSocket;
    simulateWebSocketError(ws, { messageError: true });

    render(<TestComponent client={context.client} />);
    await connectAndWait(context.client);

    const sendButton = screen.getByText('Send Request');
    sendButton.click();

    await waitFor(() => {
      expect(screen.getByText(/Failed to send message/)).toBeInTheDocument();
    });

    cleanupTest(context);
  });

  it('should handle reconnection failures', async () => {
    const context = await setupTestContext();
    const ws = context.client['ws'] as WebSocket;

    // Force multiple reconnection attempts
    simulateWebSocketError(ws, {
      connectionError: true,
      errorRate: 1,
    });

    render(<TestComponent client={context.client} />);
    const connectButton = screen.getByText('Connect');
    connectButton.click();

    await waitFor(() => {
      expect(
        screen.getByText(/Max reconnection attempts reached/)
      ).toBeInTheDocument();
    });

    cleanupTest(context);
  });

  it('should handle invalid message parsing', async () => {
    const context = await setupTestContext();
    const ws = context.client['ws'] as WebSocket;

    render(<TestComponent client={context.client} />);
    await connectAndWait(context.client);

    // Send invalid JSON
    ws.emit('message', Buffer.from('invalid json'));

    await waitFor(() => {
      expect(
        screen.getByText(/Failed to parse WebSocket message/)
      ).toBeInTheDocument();
    });

    cleanupTest(context);
  });

  it('should handle queue persistence errors', async () => {
    const context = await setupTestContext();

    // Mock localStorage to throw error
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = () => {
      throw new Error('Storage quota exceeded');
    };

    render(<TestComponent client={context.client} />);
    const sendButton = screen.getByText('Send Request');
    sendButton.click();

    await waitFor(() => {
      expect(
        screen.getByText(/Failed to save message queue/)
      ).toBeInTheDocument();
    });

    // Restore localStorage
    localStorage.setItem = originalSetItem;
    cleanupTest(context);
  });
});
