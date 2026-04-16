import { jest } from '@jest/globals';

// Mock ReadableStream if not available
if (typeof global.ReadableStream === 'undefined') {
  global.ReadableStream = class MockReadableStream {
    locked: boolean = false;
    constructor(underlyingSource?: UnderlyingSource) {
      if (underlyingSource?.start) {
        underlyingSource.start({
          enqueue: () => {},
          close: () => {},
        } as any);
      }
    }
    cancel() {
      return Promise.resolve();
    }
    getReader() {
      return {} as any;
    }
    pipeThrough() {
      return new MockReadableStream();
    }
    pipeTo() {
      return Promise.resolve();
    }
    tee() {
      return [new MockReadableStream(), new MockReadableStream()];
    }
  } as any;
}

// Mock ResizeObserver
global.ResizeObserver = class MockResizeObserver implements ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
} as any;

// Mock IntersectionObserver
global.IntersectionObserver = class MockIntersectionObserver
  implements IntersectionObserver
{
  root: Element | null = null;
  rootMargin: string = '0px';
  thresholds: ReadonlyArray<number> = [0];
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
} as any;

// Mock WebSocket
global.WebSocket = class MockWebSocket implements WebSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;

  readonly CONNECTING = WebSocket.CONNECTING;
  readonly OPEN = WebSocket.OPEN;
  readonly CLOSING = WebSocket.CLOSING;
  readonly CLOSED = WebSocket.CLOSED;

  binaryType: BinaryType = 'blob';
  bufferedAmount: number = 0;
  extensions: string = '';
  onclose: ((this: WebSocket, ev: CloseEvent) => any) | null = null;
  onerror: ((this: WebSocket, ev: Event) => any) | null = null;
  onmessage: ((this: WebSocket, ev: MessageEvent) => any) | null = null;
  onopen: ((this: WebSocket, ev: Event) => any) | null = null;
  protocol: string = '';
  readyState: number = WebSocket.CONNECTING;
  url: string = '';

  constructor(url: string | URL) {
    this.url = url.toString();
  }

  close(code?: number, reason?: string): void {
    console.debug('WebSocket.close:', { code, reason });
  }

  send(data: string | ArrayBufferLike | Blob | ArrayBufferView): void {
    console.debug('WebSocket.send:', data);
  }

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject
  ): void {
    console.debug(
      `WebSocket addEventListener called with type: ${type}, listener: ${typeof listener}`
    );
  }

  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject
  ): void {
    console.debug(
      `WebSocket removeEventListener called with type: ${type}, listener: ${typeof listener}`
    );
  }

  dispatchEvent(event: Event): boolean {
    console.debug(`WebSocket dispatchEvent called with event: ${event.type}`);
    return true;
  }
} as any;

// Mock fetch with proper type assertions
const mockFetch = jest
  .fn()
  .mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
    console.debug(
      `Fetch called with input: ${input}, init: ${JSON.stringify(init)}`
    );
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve({}),
      text: () => Promise.resolve(''),
      blob: () => Promise.resolve(new Blob()),
      arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)),
      formData: () => Promise.resolve(new FormData()),
      headers: new Headers(),
    } as Response);
  });

global.fetch = mockFetch as typeof global.fetch;

// Mock localStorage
const createStorageMock = () => {
  const store: { [key: string]: string } = {};
  return {
    getItem: jest.fn((key: string): string | null => store[key] || null),
    setItem: jest.fn((key: string, value: string): void => {
      store[key] = value;
    }),
    removeItem: jest.fn((key: string): void => {
      delete store[key];
    }),
    clear: jest.fn((): void => {
      Object.keys(store).forEach(key => delete store[key]);
    }),
    key: jest.fn((index: number): string | null => {
      return Object.keys(store)[index] || null;
    }),
    length: 0,
  };
};

global.localStorage = createStorageMock() as Storage;
global.sessionStorage = createStorageMock() as Storage;

// Suppress console.error during tests
console.error = jest.fn();

// Make it a module
export {};
