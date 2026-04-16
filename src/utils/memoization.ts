import type { Memoizable } from '@/utils/types/memoization';

export function memoize<T extends Memoizable, R>(fn: (arg: T) => R): (arg: T) => R {
    const cache = new Map<string, R>();
    
    return (arg: T): R => {
        const key = JSON.stringify(arg);
        if (cache.has(key)) {
            console.log('Cache hit!');
            return cache.get(key)!;
        }
        
        console.log('Cache miss - computing result');
        const result = fn(arg);
        cache.set(key, result);
        return result;
    };
}

export class CalculationCache {
    private static instance: CalculationCache;
    private cache: Map<string, any>;
    private maxSize: number;

    private constructor(maxSize: number = 100) {
        this.cache = new Map();
        this.maxSize = maxSize;
    }

    static getInstance(): CalculationCache {
        if (!CalculationCache.instance) {
            CalculationCache.instance = new CalculationCache();
        }
        return CalculationCache.instance;
    }

    set(key: string, value: any): void {
        if (this.cache.size >= this.maxSize) {
            const firstKey = this.cache.keys().next().value;
            this.cache.delete(firstKey);
        }
        this.cache.set(key, value);
    }

    get(key: string): any {
        return this.cache.get(key);
    }

    clear(): void {
        this.cache.clear();
    }
} 
