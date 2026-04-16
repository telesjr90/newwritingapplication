"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdvancedCache = void 0;
const cache_1 = require("./cache");
class AdvancedCache extends cache_1.Cache {
    constructor(options = {}) {
        super({
            maxAge: options.maxAge,
            maxSize: options.maxSize
        });
        this.fetchPromises = new Map();
        this.staleWhileRevalidate = options.staleWhileRevalidate || false;
        this.persistToStorage = options.persistToStorage || false;
        this.compression = options.compression || false;
        this.priorityFunction = options.priorityFunction;
        if (this.persistToStorage) {
            this.loadFromStorage();
        }
    }
    async get(key, fetchFn) {
        const cached = super.get(key);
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
    async fetch(key, fetchFn) {
        let fetchPromise = this.fetchPromises.get(key);
        if (!fetchPromise) {
            fetchPromise = fetchFn().then(value => {
                this.set(key, value);
                this.fetchPromises.delete(key);
                return value;
            });
            this.fetchPromises.set(key, fetchPromise);
        }
        try {
            return await fetchPromise;
        }
        catch (error) {
            this.fetchPromises.delete(key);
            throw error;
        }
    }
    async revalidate(key, fetchFn) {
        try {
            const value = await fetchFn();
            this.set(key, value);
        }
        catch (error) {
            console.error(`Revalidation failed for key ${key}:`, error);
        }
    }
    set(key, value) {
        super.set(key, value);
        if (this.persistToStorage) {
            this.saveToStorage();
        }
    }
    async saveToStorage() {
        if (typeof localStorage === 'undefined')
            return;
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
        }
        catch (error) {
            console.error('Failed to save cache to storage:', error);
        }
    }
    async loadFromStorage() {
        if (typeof localStorage === 'undefined')
            return;
        try {
            const serialized = localStorage.getItem('advanced-cache');
            if (!serialized)
                return;
            const data = JSON.parse(this.compression
                ? await this.decompress(serialized)
                : serialized);
            for (const { key, value, timestamp } of data) {
                if (Date.now() - timestamp <= this.maxAge) {
                    this.set(key, value);
                }
            }
        }
        catch (error) {
            console.error('Failed to load cache from storage:', error);
        }
    }
    async compress(data) {
        if (!this.compression)
            return data;
        const msgBuffer = new TextEncoder().encode(data);
        const compressed = await window.CompressionStream
            ? this.streamCompress(msgBuffer)
            : this.fallbackCompress(msgBuffer);
        return btoa(String.fromCharCode(...new Uint8Array(compressed)));
    }
    async decompress(data) {
        if (!this.compression)
            return data;
        const msgBuffer = Uint8Array.from(atob(data), c => c.charCodeAt(0));
        const decompressed = await window.DecompressionStream
            ? this.streamDecompress(msgBuffer)
            : this.fallbackDecompress(msgBuffer);
        return new TextDecoder().decode(decompressed);
    }
    async streamCompress(data) {
        const stream = new Response(data).body
            .pipeThrough(new window.CompressionStream('gzip'));
        return new Response(stream).arrayBuffer();
    }
    async streamDecompress(data) {
        const stream = new Response(data).body
            .pipeThrough(new window.DecompressionStream('gzip'));
        return new Response(stream).arrayBuffer();
    }
    async fallbackCompress(data) {
        // Fallback compression implementation
        return data.buffer;
    }
    async fallbackDecompress(data) {
        // Fallback decompression implementation
        return data.buffer;
    }
}
exports.AdvancedCache = AdvancedCache;
