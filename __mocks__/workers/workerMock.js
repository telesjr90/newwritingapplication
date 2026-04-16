class MockWorker {
  constructor(stringUrl) {
    this.url = stringUrl;
    this.onmessage = null;
    this.onmessageerror = null;
    this.onerror = null;
    this.listeners = {};
  }

  addEventListener(type, listener) {
    if (!this.listeners[type]) {
      this.listeners[type] = [];
    }
    this.listeners[type].push(listener);
  }

  removeEventListener(type, listener) {
    if (!this.listeners[type]) return;
    const index = this.listeners[type].indexOf(listener);
    if (index > -1) {
      this.listeners[type].splice(index, 1);
    }
  }

  dispatchEvent(event) {
    const listeners = this.listeners[event.type] || [];
    listeners.forEach(listener => listener(event));
    return true;
  }

  postMessage(message) {
    // Simulate async message processing
    setTimeout(() => {
      if (this.onmessage) {
        this.onmessage({ data: message });
      }
      this.dispatchEvent({ type: 'message', data: message });
    }, 0);
  }

  terminate() {
    // Clean up
    this.onmessage = null;
    this.onmessageerror = null;
    this.onerror = null;
    this.listeners = {};
  }
}

module.exports = MockWorker; 