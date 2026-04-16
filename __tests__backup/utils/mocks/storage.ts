class MockStorage implements Storage {
  private store: { [key: string]: string } = {};
  private length_: number = 0;

  get length(): number {
    return this.length_;
  }

  clear(): void {
    this.store = {};
    this.length_ = 0;
    if (process.env.DEBUG === 'true') {
      console.debug('Storage cleared');
    }
  }

  getItem(key: string): string | null {
    const value = this.store[key] || null;
    if (process.env.DEBUG === 'true') {
      console.debug('Storage getItem:', { key, value });
    }
    return value;
  }

  key(index: number): string | null {
    const keys = Object.keys(this.store);
    const value = index < 0 || index >= keys.length ? null : keys[index];
    if (process.env.DEBUG === 'true') {
      console.debug('Storage key:', { index, value });
    }
    return value;
  }

  removeItem(key: string): void {
    if (key in this.store) {
      delete this.store[key];
      this.length_--;
      if (process.env.DEBUG === 'true') {
        console.debug('Storage removeItem:', { key });
      }
    }
  }

  setItem(key: string, value: string): void {
    if (!(key in this.store)) {
      this.length_++;
    }
    this.store[key] = value;
    if (process.env.DEBUG === 'true') {
      console.debug('Storage setItem:', { key, value });
    }
  }

  // Helper methods for testing
  _getStore(): { [key: string]: string } {
    return { ...this.store };
  }

  _reset(): void {
    this.clear();
  }
}

export const mockStorage = () => new MockStorage();
