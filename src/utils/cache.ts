type CacheOptions = {
    maxAge?: number; // in milliseconds
};

type CacheEntry<T> = {
    value: T;
    timestamp: number;
};

class Cache {
    private static instance: Cache;
    private cache: Map<string, CacheEntry<any>>;

    private constructor() {
        this.cache = new Map();
    }

    static getInstance(): Cache {
        if (!Cache.instance) {
            Cache.instance = new Cache();
        }
        return Cache.instance;
    }

    set<T>(key: string, value: T, options: CacheOptions = {}): void {
        const entry: CacheEntry<T> = {
            value,
            timestamp: Date.now(),
        };
        this.cache.set(key, entry);
    }

    get<T>(key: string, options: CacheOptions = {}): T | null {
        const entry = this.cache.get(key) as CacheEntry<T>;

        if (!entry) {return null;}

        if (options.maxAge && Date.now() - entry.timestamp > options.maxAge) {
            this.cache.delete(key);
            return null;
        }

        return entry.value;
    }

    has(key: string): boolean {
        return this.cache.has(key);
    }

    delete(key: string): void {
        this.cache.delete(key);
    }

    clear(): void {
        this.cache.clear();
    }
}

export const cache = Cache.getInstance();

// Memoization decorator
export function memoize(maxAge?: number) {
    return function (
        target: any,
        propertyKey: string,
        descriptor: PropertyDescriptor
    ) {
        const originalMethod = descriptor.value;
        const cacheKey = `${target.constructor.name}.${propertyKey}`;

        descriptor.value = function (...args: any[]) {
            const key = `${cacheKey}:${JSON.stringify(args)}`;
            const cached = cache.get(key, { maxAge });

            if (cached !== null) {
                return cached;
            }

            const result = originalMethod.apply(this, args);
            cache.set(key, result, { maxAge });
            return result;
        };

        return descriptor;
    };
}

// Create default caches for different purposes
export const narrativeCache = new Cache<any>({ maxSize: 50, maxAge: 30 * 60 * 1000 }); // 30 minutes
export const userCache = new Cache<any>({ maxSize: 100, maxAge: 60 * 60 * 1000 }); // 1 hour

export const cacheService = {
    get: async <T>(key: string): Promise<T | null> => {
        try {
            const value = localStorage.getItem(key);
            if (!value) {return null;}
            return JSON.parse(value) as T;
        } catch (error) {
            console.error('Cache read error:', error);
            return null;
        }
    },
    set: async <T>(key: string, value: T): Promise<void> => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error('Cache write error:', error);
        }
    },
    remove: async (key: string): Promise<void> => {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error('Cache delete error:', error);
        }
    },
    clear: async (): Promise<void> => {
        try {
            localStorage.clear();
        } catch (error) {
            console.error('Cache clear error:', error);
        }
    }
};
