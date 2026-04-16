import { act, fireEvent, render, screen } from '../utils/test-utils';
import React from 'react';
;
import '@testing-library/jest-dom';
import { Chat } from '../../components/Chat';

// Mock WebSocket
class MockWebSocket {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onopen: (() => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: ((error: Event) => void) | null = null;
  send = jest.fn();
  close = jest.fn();

  constructor(url: string) {}

  // Helper to simulate receiving messages
  simulateMessage(data: any) {
    if (this.onmessage) {
      this.onmessage(new MessageEvent('message', { data: JSON.stringify(data) }));
    }
  }

  // Helper to simulate connection open
  simulateOpen() {
    if (this.onopen) {
      this.onopen();
    }
  }
}

// Replace the global WebSocket with our mock
(global as any).WebSocket = MockWebSocket;

describe('Chat Component', () => {
  let mockWs: MockWebSocket;

  beforeEach(() => {
    mockWs = new MockWebSocket('ws://test');
    jest.clearAllMocks();
  });

  test('renders chat component', () => {
    render(<Chat />);
    expect(screen.getByTestId('chat-container')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/type a message/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument();
  });

  test('sends message when clicking send button', async () => {
    render(<Chat />);
    const input = screen.getByPlaceholderText(/type a message/i);
    const sendButton = screen.getByRole('button', { name: /send/i });

    await act(async () => {
      fireEvent.change(input, { target: { value: 'Hello, World!' } });
      fireEvent.click(sendButton);
    });

    expect(mockWs.send).toHaveBeenCalledWith(JSON.stringify({
      type: 'message',
      content: 'Hello, World!'
    }));
  });

  test('displays received messages', async () => {
    render(<Chat />);
    
    await act(async () => {
      mockWs.simulateOpen();
      mockWs.simulateMessage({
        type: 'message',
        content: 'Test message',
        sender: 'user1'
      });
    });

    expect(screen.getByText('Test message')).toBeInTheDocument();
  });

  test('shows offline status when disconnected', async () => {
    render(<Chat />);
    
    await act(async () => {
      mockWs.onclose?.();
    });

    expect(screen.getByText(/offline/i)).toBeInTheDocument();
  });

  test('handles message history', async () => {
    render(<Chat />);
    
    await act(async () => {
      mockWs.simulateOpen();
      mockWs.simulateMessage({
        type: 'history',
        messages: [
          { content: 'Message 1', sender: 'user1', timestamp: new Date().toISOString() },
          { content: 'Message 2', sender: 'user2', timestamp: new Date().toISOString() }
        ]
      });
    });

    expect(screen.getByText('Message 1')).toBeInTheDocument();
    expect(screen.getByText('Message 2')).toBeInTheDocument();
  });

  test('handles error states', async () => {
    render(<Chat />);
    
    await act(async () => {
      mockWs.onerror?.(new Event('error'));
    });

    expect(screen.getByText(/connection error/i)).toBeInTheDocument();
  });

  test('reconnects automatically when connection is lost', async () => {
    jest.useFakeTimers();
    render(<Chat />);
    
    await act(async () => {
      mockWs.onclose?.();
    });

    expect(screen.getByText(/offline/i)).toBeInTheDocument();

    await act(async () => {
      jest.advanceTimersByTime(5000);
    });

    expect(global.WebSocket).toHaveBeenCalledTimes(2);
    jest.useRealTimers();
  });
}); 