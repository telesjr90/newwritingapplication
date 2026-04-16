import { Cache } from '@/utils/cache';

interface AdvancedCacheOptions {
  maxAge?: number;
  maxSize?: number;
  staleWhileRevalidate?: boolean;
  persistToStorage?: boolean;
  compression?: boolean;
  priorityFunction?: (key: string, value: any) => number;
}

export class AdvancedCache<T> extends Cache<T> {
  private staleWhileRevalidate: boolean;
  private persistToStorage: boolean;
  private compression: boolean;
  private priorityFunction?: (key: string, value: T) => number;
  private fetchPromises: Map<string, Promise<T>> = new Map();

  constructor(options: AdvancedCacheOptions = {}) {
    super({
      maxAge: options.maxAge,
      maxSize: options.maxSize
    });
    this.staleWhileRevalidate = options.staleWhileRevalidate || false;
    this.persistToStorage = options.persistToStorage || false;
    this.compression = options.compression || false;
    this.priorityFunction = options.priorityFunction;

    if (this.persistToStorage) {
      this.loadFromStorage();
    }
  }

  async get<R = T>(
    key: string,
    fetchFn?: () => Promise<R>
  ): Promise<R | null> {
    const cached = super.get<R>(key);

    if (cached !== null) {
      if (this.staleWhileRevalidate && fetchFn) {
        this.revalidate(key, fetchFn);
      }
      return cached;
    }

    if (fetchFn) {
      return this.fetch(key, fetchFn);
    }

    return null;
  }

  private async fetch<R>(
    key: string,
    fetchFn: () => Promise<R>
  ): Promise<R | null> {
    let fetchPromise = this.fetchPromises.get(key) as Promise<R>;

    if (!fetchPromise) {
      fetchPromise = fetchFn().then(value => {
        this.set(key, value as unknown as T);
        this.fetchPromises.delete(key);
        return value;
      });
      this.fetchPromises.set(key, fetchPromise);
    }

    try {
      return await fetchPromise;
    } catch (error) {
      this.fetchPromises.delete(key);
      throw error;
    }
  }

  private async revalidate<R>(
    key: string,
    fetchFn: () => Promise<R>
  ): Promise<void> {
    try {
      const value = await fetchFn();
      this.set(key, value as unknown as T);
    } catch (error) {
      console.error(`Revalidation failed for key ${key}:`, error);
    }
  }

  set(key: string, value: T): void {
    super.set(key, value);
    if (this.persistToStorage) {
      this.saveToStorage();
    }
  }

  private async saveToStorage(): Promise<void> {
    if (typeof localStorage === 'undefined') {return;}

    const data = Array.from(this.cache.entries()).map(([key, entry]) => ({
      key,
      value: entry.value,
      timestamp: entry.timestamp
    }));

    try {
      const serialized = this.compression
        ? await this.compress(JSON.stringify(data))
        : JSON.stringify(data);
      
      localStorage.setItem('advanced-cache', serialized);
    } catch (error) {
      console.error('Failed to save cache to storage:', error);
    }
  }

  private async loadFromStorage(): Promise<void> {
    if (typeof localStorage === 'undefined') {return;}

    try {
      const serialized = localStorage.getItem('advanced-cache');
      if (!serialized) {return;}

      const data = JSON.parse(
        this.compression
          ? await this.decompress(serialized)
          : serialized
      );

      for (const { key, value, timestamp } of data) {
        if (Date.now() - timestamp <= this.maxAge) {
          this.set(key, value);
        }
      }
    } catch (error) {
      console.error('Failed to load cache from storage:', error);
    }
  }

  private async compress(data: string): Promise<string> {
    if (!this.compression) {return data;}
    
    const msgBuffer = new TextEncoder().encode(data);
    const compressed = await (window as any).CompressionStream
      ? this.streamCompress(msgBuffer)
      : this.fallbackCompress(msgBuffer);
    
    return btoa(String.fromCharCode(...new Uint8Array(compressed)));
  }

  private async decompress(data: string): Promise<string> {
    if (!this.compression) {return data;}
    
    const msgBuffer = Uint8Array.from(atob(data), c => c.charCodeAt(0));
    const decompressed = await (window as any).DecompressionStream
      ? this.streamDecompress(msgBuffer)
      : this.fallbackDecompress(msgBuffer);
    
    return new TextDecoder().decode(decompressed);
  }

  private async streamCompress(data: Uint8Array): Promise<ArrayBuffer> {
    const stream = new Response(data).body
      .pipeThrough(new (window as any).CompressionStream('gzip'));
    return new Response(stream).arrayBuffer();
  }

  private async streamDecompress(data: Uint8Array): Promise<ArrayBuffer> {
    const stream = new Response(data).body
      .pipeThrough(new (window as any).DecompressionStream('gzip'));
    return new Response(stream).arrayBuffer();
  }

  private async fallbackCompress(data: Uint8Array): Promise<ArrayBuffer> {
    // Fallback compression implementation
    return data.buffer;
  }

  private async fallbackDecompress(data: Uint8Array): Promise<ArrayBuffer> {
    // Fallback decompression implementation
    return data.buffer;
  }
} 