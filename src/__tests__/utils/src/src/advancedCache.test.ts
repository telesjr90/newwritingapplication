import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AdvancedCache } from '../core/cache/advancedCache';

describe('AdvancedCache', () => {
  let cache: AdvancedCache<string>;
  let fetchCount: number;

  beforeEach(() => {
    cache = new AdvancedCache<string>({
      maxSize: 100,
      maxAge: 1000
    });
    fetchCount = 0;
  });

  const mockFetch = () => {
    fetchCount++;
    return new Promise<string>(resolve => setTimeout(() => resolve('value'), 100));
  };

  it('handles concurrent fetches', async () => {
    // Start multiple concurrent fetches for the same key
    const promises = Array(5).fill(null).map(() => cache.get('key', mockFetch));
    const results = await Promise.all(promises);

    // All fetches should return the same value
    expect(results.every(value => value === 'value')).toBe(true);
    
    // The fetch function should only be called once
    expect(fetchCount).toBe(1);
    
    // Verify the value is cached
    const cachedValue = await cache.get('key');
    expect(cachedValue).toBe('value');

    // Subsequent fetch should use cached value
    const subsequentValue = await cache.get('key', mockFetch);
    expect(subsequentValue).toBe('value');
    expect(fetchCount).toBe(1); // Should not have called fetch again
  });

  it('handles cache expiration', async () => {
    // Set a short maxAge
    cache = new AdvancedCache<string>({
      maxSize: 100,
      maxAge: 100 // 100ms
    });

    // Initial fetch
    const value = await cache.get('key', mockFetch);
    expect(value).toBe('value');
    expect(fetchCount).toBe(1);

    // Wait for cache to expire
    await new Promise(resolve => setTimeout(resolve, 150));

    // Should fetch again after expiration
    const expiredValue = await cache.get('key', mockFetch);
    expect(expiredValue).toBe('value');
    expect(fetchCount).toBe(2);
  });

  it('respects maxSize limit', async () => {
    // Set a small maxSize
    cache = new AdvancedCache<string>({
      maxSize: 2,
      maxAge: 1000
    });

    // Fill the cache
    await cache.get('key1', () => Promise.resolve('value1'));
    await cache.get('key2', () => Promise.resolve('value2'));

    // This should evict the oldest entry
    await cache.get('key3', () => Promise.resolve('value3'));

    // First key should be evicted
    const evictedValue = await cache.get('key1');
    expect(evictedValue).toBeNull();

    // Later keys should still be present
    expect(await cache.get('key2')).toBe('value2');
    expect(await cache.get('key3')).toBe('value3');
  });
}); 