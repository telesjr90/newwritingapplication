import { EventEmitter } from 'events';

export interface WebSocketEventMap {
  close: CloseEvent;
  error: Event;
  message: MessageEvent;
  open: Event;
}

export interface WebSocketOptions {
  protocols?: string | string[];
  reconnectOnClose?: boolean;
  maxReconnectAttempts?: number;
  reconnectInterval?: number;
  simulatedLatency?: number;
  errorSimulation?: {
    connectionError?: boolean;
    messageError?: boolean;
    disconnectAfter?: number;
    errorRate?: number;
  };
}

// WebSocket states as per the spec
const enum ReadyState {
  CONNECTING = 0,
  OPEN = 1,
  CLOSING = 2,
  CLOSED = 3,
}

class MockWebSocket extends EventEmitter {
  public url: string;
  public readyState: ReadyState;
  public protocol: string;
  public bufferedAmount: number;
  public extensions: string;
  public binaryType: 'blob' | 'arraybuffer';

  private options: WebSocketOptions;
  private reconnectAttempts: number = 0;
  private disconnectTimeout?: NodeJS.Timeout;
  private isCleanDisconnect: boolean = true;

  constructor(url: string, protocols?: string | string[]) {
    super();
    this.url = url;
    this.readyState = ReadyState.CONNECTING;
    this.protocol = Array.isArray(protocols) ? protocols[0] : protocols || '';
    this.bufferedAmount = 0;
    this.extensions = '';
    this.binaryType = 'blob';
    this.options = {
      protocols,
      reconnectOnClose: true,
      maxReconnectAttempts: 5,
      reconnectInterval: 1000,
      simulatedLatency: 100,
      errorSimulation: {
        connectionError: false,
        messageError: false,
        disconnectAfter: 0,
        errorRate: 0,
      },
    };

    // Simulate connection
    setTimeout(() => this.connect(), this.options.simulatedLatency || 100);
  }

  // Event handlers
  public onclose: ((event: CloseEvent) => void) | null = null;
  public onerror: ((event: Event) => void) | null = null;
  public onmessage: ((event: MessageEvent) => void) | null = null;
  public onopen: ((event: Event) => void) | null = null;

  // Methods
  public close(code?: number, reason?: string): void {
    if (this.readyState === ReadyState.CLOSED) return;

    this.readyState = ReadyState.CLOSING;
    clearTimeout(this.disconnectTimeout);

    setTimeout(() => {
      this.readyState = ReadyState.CLOSED;
      const closeEvent = new CloseEvent('close', {
        code: code || (this.isCleanDisconnect ? 1000 : 1006),
        reason:
          reason ||
          (this.isCleanDisconnect ? 'Normal closure' : 'Abnormal closure'),
        wasClean: this.isCleanDisconnect,
      });
      this.emit('close', closeEvent);
      if (this.onclose) this.onclose(closeEvent);

      if (this.options.reconnectOnClose && !this.isCleanDisconnect) {
        this.handleReconnect();
      }
    }, this.options.simulatedLatency || 100);
  }

  public send(data: string | ArrayBufferLike | Blob | ArrayBufferView): void {
    if (this.readyState !== ReadyState.OPEN) {
      throw new Error('WebSocket is not connected');
    }

    // Simulate message error based on error rate
    if (
      this.options.errorSimulation?.messageError ||
      (this.options.errorSimulation?.errorRate &&
        Math.random() < this.options.errorSimulation.errorRate)
    ) {
      const errorEvent = new Event('error');
      this.emit('error', errorEvent);
      if (this.onerror) this.onerror(errorEvent);
      return;
    }

    // Simulate message echo with latency
    setTimeout(() => {
      if (this.readyState === ReadyState.OPEN) {
        const messageEvent = new MessageEvent('message', { data });
        this.emit('message', messageEvent);
        if (this.onmessage) this.onmessage(messageEvent);
      }
    }, this.options.simulatedLatency || 50);
  }

  private connect(): void {
    if (this.readyState === ReadyState.OPEN) return;

    try {
      // Simulate connection error
      if (this.options.errorSimulation?.connectionError) {
        throw new Error('Simulated connection error');
      }

      this.readyState = ReadyState.OPEN;
      this.isCleanDisconnect = true;
      const openEvent = new Event('open');
      this.emit('open', openEvent);
      if (this.onopen) this.onopen(openEvent);
      this.reconnectAttempts = 0;

      // Set up disconnection timer if specified
      if (this.options.errorSimulation?.disconnectAfter) {
        this.disconnectTimeout = setTimeout(() => {
          this.isCleanDisconnect = false;
          this.close(1006, 'Simulated disconnect');
        }, this.options.errorSimulation.disconnectAfter);
      }
    } catch (error) {
      this.isCleanDisconnect = false;
      const errorEvent = new Event('error');
      this.emit('error', errorEvent);
      if (this.onerror) this.onerror(errorEvent);
      this.handleReconnect();
    }
  }

  private handleReconnect(): void {
    if (!this.options.reconnectOnClose) return;

    if (this.reconnectAttempts < (this.options.maxReconnectAttempts || 5)) {
      this.reconnectAttempts++;
      setTimeout(() => {
        if (this.readyState === ReadyState.CLOSED) {
          this.readyState = ReadyState.CONNECTING;
          this.connect();
        }
      }, this.options.reconnectInterval);
    } else {
      // Max reconnection attempts reached
      this.readyState = ReadyState.CLOSED;
      const closeEvent = new CloseEvent('close', {
        code: 1006,
        reason: 'Max reconnection attempts reached',
        wasClean: false,
      });
      this.emit('close', closeEvent);
      if (this.onclose) this.onclose(closeEvent);
    }
  }

  // Method to configure error simulation at runtime
  public setErrorSimulation(
    options: WebSocketOptions['errorSimulation']
  ): void {
    this.options.errorSimulation = {
      ...this.options.errorSimulation,
      ...options,
    };
  }

  // Method to configure network latency at runtime
  public setLatency(latency: number): void {
    this.options.simulatedLatency = latency;
  }
}

export { MockWebSocket as WebSocket };
