class MockWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  
  constructor(stringUrl: string) {
    // Constructor implementation
  }

  postMessage(message: any) {
    if (this.onmessage) {
      const event = new MessageEvent('message', { data: message });
      this.onmessage(event);
    }
  }

  addEventListener(type: string, listener: EventListener) {
    if (type === 'message') {
      this.onmessage = listener as (event: MessageEvent) => void;
    } else if (type === 'error') {
      this.onerror = listener as (event: ErrorEvent) => void;
    }
  }

  removeEventListener(type: string, listener: EventListener) {
    if (type === 'message' && this.onmessage === listener) {
      this.onmessage = null;
    } else if (type === 'error' && this.onerror === listener) {
      this.onerror = null;
    }
  }

  terminate() {
    this.onmessage = null;
    this.onerror = null;
  }
}

export default MockWorker; 