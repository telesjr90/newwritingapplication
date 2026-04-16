export class CacheManager {
  private cache: Map<string, any> = new Map();

  async set(key: string, value: any): Promise<void> {
    this.cache.set(key, value);
  }

  async get<T>(key: string): Promise<T | null> {
    const value = this.cache.get(key);
    return value || null;
  }

  async delete(key: string): Promise<void> {
    this.cache.delete(key);
  }

  async clear(): Promise<void> {
    this.cache.clear();
  }

  dispose(): void {
    this.cache.clear();
  }
}
