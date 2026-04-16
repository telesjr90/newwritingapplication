export interface CacheOptions {
    maxSize?: number;
    ttl?: number;
}

export interface CacheEntry<T> {
    value: T;
    timestamp: number;
} 