"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryManager = void 0;
class MemoryManager {
    constructor(config = {}) {
        this.cleanupInterval = null;
        this.config = {
            maxHeapSize: 512 * 1024 * 1024, // 512MB
            gcThreshold: 0.8, // 80% of max heap
            enableAutoCleanup: true,
            cleanupInterval: 60000, // 1 minute
            cacheLimit: 1000,
            ...config
        };
        this.stats = {
            heapUsed: 0,
            heapTotal: 0,
            cacheSize: 0,
            gcCount: 0,
            lastGC: 0
        };
        this.cache = new Map();
        this.disposables = new Set();
        this.initialize();
    }
    initialize() {
        if (this.config.enableAutoCleanup) {
            this.startAutoCleanup();
        }
        this.updateStats();
    }
    startAutoCleanup() {
        this.cleanupInterval = setInterval(() => {
            this.cleanup();
        }, this.config.cleanupInterval);
    }
    async cleanup() {
        await this.updateStats();
        if (this.stats.heapUsed > this.config.maxHeapSize * this.config.gcThreshold) {
            await this.forceGarbageCollection();
        }
        this.cleanCache();
        this.disposeUnusedResources();
    }
    async updateStats() {
        if (globalThis.performance && performance.memory) {
            const memory = performance.memory;
            this.stats.heapUsed = memory.usedJSHeapSize;
            this.stats.heapTotal = memory.totalJSHeapSize;
        }
        this.stats.cacheSize = this.cache.size;
    }
    async forceGarbageCollection() {
        // Clear cache if memory pressure is high
        if (this.stats.heapUsed > this.config.maxHeapSize * 0.9) {
            this.cache.clear();
        }
        // Dispose registered resources
        this.disposables.forEach(disposable => {
            try {
                disposable.dispose();
            }
            catch (error) {
                console.error('Error disposing resource:', error);
            }
        });
        // Update GC stats
        this.stats.gcCount++;
        this.stats.lastGC = Date.now();
    }
    registerDisposable(disposable) {
        this.disposables.add(disposable);
    }
    unregisterDisposable(disposable) {
        this.disposables.delete(disposable);
    }
    setCacheItem(key, value, ttl = 3600000 // 1 hour default
    ) {
        if (this.cache.size >= this.config.cacheLimit) {
            this.cleanCache();
        }
        this.cache.set(key, {
            data: value,
            expires: Date.now() + ttl
        });
    }
    getCacheItem(key) {
        const item = this.cache.get(key);
        if (!item)
            return null;
        if (item.expires < Date.now()) {
            this.cache.delete(key);
            return null;
        }
        return item.data;
    }
    cleanCache() {
        const now = Date.now();
        for (const [key, item] of this.cache) {
            if (item.expires < now) {
                this.cache.delete(key);
            }
        }
    }
    disposeUnusedResources() {
        // Implementation would depend on specific resource types
        // For example, disposing WebGL textures, Web Workers, etc.
    }
    getStats() {
        return { ...this.stats };
    }
    setMaxHeapSize(size) {
        this.config.maxHeapSize = size;
    }
    dispose() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
        }
        this.cache.clear();
        this.disposables.forEach(disposable => {
            try {
                disposable.dispose();
            }
            catch (error) {
                console.error('Error disposing resource:', error);
            }
        });
        this.disposables.clear();
    }
}
exports.MemoryManager = MemoryManager;
