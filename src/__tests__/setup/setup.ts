import { cleanup } from '../utils/test-utils';
import '@testing-library/jest-dom';
;
import { Readable } from 'stream';
import { TextDecoder, TextEncoder } from 'util';
import { afterEach, vi } from 'vitest';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock ReadableStream if not available
if (typeof global.ReadableStream === 'undefined') {
  global.ReadableStream = class MockReadableStream {
    constructor(options: { start?: (controller: any) => void }) {
      if (options.start) {
        const readable = new Readable();
        options.start({
          enqueue: (chunk: any) => {
            readable.push(chunk);
          },
          close: () => {
            readable.push(null);
          },
        });
      }
    }
  } as any;
}

// Mock TextEncoder/TextDecoder if not available
if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = TextEncoder as any;
}
if (typeof global.TextDecoder === 'undefined') {
  global.TextDecoder = TextDecoder as any;
}

// Mock Web Workers
class MockWorker {
  onmessage: ((this: Worker, ev: MessageEvent) => any) | null = null;
  onerror: ((this: Worker, ev: ErrorEvent) => any) | null = null;
  onmessageerror: ((this: Worker, ev: MessageEvent) => any) | null = null;
  addEventListener = vi.fn();
  removeEventListener = vi.fn();
  dispatchEvent = vi.fn();

  postMessage(message: any) {
    if (this.onmessage) {
      const event = new MessageEvent('message', { data: message });
      this.onmessage.call(this as any, event);
    }
  }

  terminate() {}
}

global.Worker = MockWorker as any;

// Mock WebSocket
class MockWebSocket {
  onopen: ((this: WebSocket, ev: Event) => any) | null = null;
  onmessage: ((this: WebSocket, ev: MessageEvent) => any) | null = null;
  onclose: ((this: WebSocket, ev: CloseEvent) => any) | null = null;
  onerror: ((this: WebSocket, ev: Event) => any) | null = null;
  send(data: string | ArrayBufferLike | Blob | ArrayBufferView) {}
  close(code?: number, reason?: string) {}
}

global.WebSocket = MockWebSocket as any;

// Mock fetch
global.fetch = vi.fn(() =>
  Promise.resolve({
    json: () => Promise.resolve({}),
    ok: true,
    status: 200,
    statusText: 'OK',
    headers: new Headers(),
    redirected: false,
    type: 'basic' as ResponseType,
    url: 'http://localhost',
    clone: () => ({} as Response),
    body: null,
    bodyUsed: false,
    arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)),
    blob: () => Promise.resolve(new Blob()),
    formData: () => Promise.resolve(new FormData()),
    text: () => Promise.resolve(''),
  } as Response)
) as jest.Mock;

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
};

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock sessionStorage
const sessionStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
};

Object.defineProperty(window, 'sessionStorage', { value: sessionStorageMock });

// Set up environment variables
process.env.VITE_API_BASE_URL = 'http://localhost:3000';
process.env.GOOGLE_CLOUD_API_KEY = 'test-api-key';

// Suppress console errors during tests
console.error = vi.fn();
console.warn = vi.fn();
