"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CalculationCache = void 0;
exports.memoize = memoize;
function memoize(fn) {
    const cache = new Map();
    return (arg) => {
        const key = JSON.stringify(arg);
        if (cache.has(key)) {
            console.log('Cache hit!');
            return cache.get(key);
        }
        console.log('Cache miss - computing result');
        const result = fn(arg);
        cache.set(key, result);
        return result;
    };
}
class CalculationCache {
    constructor(maxSize = 100) {
        this.cache = new Map();
        this.maxSize = maxSize;
    }
    static getInstance() {
        if (!CalculationCache.instance) {
            CalculationCache.instance = new CalculationCache();
        }
        return CalculationCache.instance;
    }
    set(key, value) {
        if (this.cache.size >= this.maxSize) {
            const firstKey = this.cache.keys().next().value;
            this.cache.delete(firstKey);
        }
        this.cache.set(key, value);
    }
    get(key) {
        return this.cache.get(key);
    }
    clear() {
        this.cache.clear();
    }
}
exports.CalculationCache = CalculationCache;
