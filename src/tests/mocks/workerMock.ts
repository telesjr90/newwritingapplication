class MockWorker {
  onmessage: ((this: Worker, ev: MessageEvent) => any) | null = null;
  onerror: ((this: Worker, ev: ErrorEvent) => any) | null = null;
  onmessageerror: ((this: Worker, ev: MessageEvent) => any) | null = null;
  addEventListener = jest.fn();
  removeEventListener = jest.fn();
  dispatchEvent = jest.fn();

  constructor(stringUrl: string) {
    // Mock implementation
  }

  postMessage(message: any, transfer?: Transferable[]) {
    if (this.onmessage) {
      const event = new MessageEvent('message', { data: message });
      this.onmessage.call(this as any, event);
    }
  }

  terminate() {
    // Mock implementation
  }
}

export default MockWorker;
