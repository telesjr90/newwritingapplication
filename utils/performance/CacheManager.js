"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CacheManager = void 0;
class CacheManager {
    constructor(config = {}) {
        this.totalSize = 0;
        this.config = {
            strategy: 'lru',
            maxSize: 100 * 1024 * 1024, // 100MB
            ttl: 3600000, // 1 hour
            enableCompression: true,
            persistToDisk: false,
            compressionLevel: 6,
            ...config
        };
        this.cache = new Map();
        this.stats = {
            hits: 0,
            misses: 0,
            size: 0,
            evictions: 0,
            lastEviction: 0
        };
        this.initializeCache();
    }
    initializeCache() {
        if (this.config.persistToDisk) {
            this.loadFromDisk();
        }
    }
    async set(key, value, options = {}) {
        const size = this.calculateSize(value);
        // Check if we need to make space
        if (this.totalSize + size > this.config.maxSize) {
            await this.evict(size);
        }
        const item = {
            key,
            value,
            size,
            hits: 0,
            lastAccess: Date.now(),
            expires: Date.now() + (options.ttl || this.config.ttl)
        };
        if (options.compress ?? this.config.enableCompression) {
            item.value = await this.compress(value);
            item.compressed = true;
        }
        this.cache.set(key, item);
        this.totalSize += size;
        this.stats.size = this.totalSize;
    }
    async get(key) {
        const item = this.cache.get(key);
        if (!item) {
            this.stats.misses++;
            return null;
        }
        if (item.expires < Date.now()) {
            this.cache.delete(key);
            this.totalSize -= item.size;
            this.stats.size = this.totalSize;
            this.stats.misses++;
            return null;
        }
        item.hits++;
        item.lastAccess = Date.now();
        this.stats.hits++;
        if (item.compressed) {
            return this.decompress(item.value);
        }
        return item.value;
    }
    async evict(requiredSize) {
        let evictedSize = 0;
        const entries = Array.from(this.cache.entries());
        switch (this.config.strategy) {
            case 'lru':
                entries.sort((a, b) => a[1].lastAccess - b[1].lastAccess);
                break;
            case 'fifo':
                // Already in insertion order
                break;
            case 'lfu':
                entries.sort((a, b) => a[1].hits - b[1].hits);
                break;
        }
        for (const [key, item] of entries) {
            if (evictedSize >= requiredSize)
                break;
            this.cache.delete(key);
            evictedSize += item.size;
            this.totalSize -= item.size;
            this.stats.evictions++;
        }
        this.stats.lastEviction = Date.now();
        this.stats.size = this.totalSize;
        if (this.config.persistToDisk) {
            await this.saveToDisk();
        }
    }
    calculateSize(value) {
        // Basic size estimation
        return new TextEncoder().encode(JSON.stringify(value)).length;
    }
    async compress(value) {
        if (typeof CompressionStream === 'undefined') {
            return value;
        }
        // Implementation would use CompressionStream API
        return value;
    }
    async decompress(value) {
        if (typeof DecompressionStream === 'undefined') {
            return value;
        }
        // Implementation would use DecompressionStream API
        return value;
    }
    async loadFromDisk() {
        // Implementation for loading cache from disk
        // Would typically use IndexedDB or similar
    }
    async saveToDisk() {
        // Implementation for saving cache to disk
        // Would typically use IndexedDB or similar
    }
    clear() {
        this.cache.clear();
        this.totalSize = 0;
        this.stats.size = 0;
    }
    getStats() {
        return { ...this.stats };
    }
    getConfig() {
        return { ...this.config };
    }
    dispose() {
        if (this.config.persistToDisk) {
            this.saveToDisk().catch(console.error);
        }
        this.clear();
    }
}
exports.CacheManager = CacheManager;
