declare module 'lru-cache' {
    export interface Options<K, V> {
        max?: number;
        maxAge?: number;
        updateAgeOnGet?: boolean;
        dispose?: (key: K, value: V) => void;
        sizeCalculation?: (value: V) => number;
    }

    export default class LRUCache<K, V> {
        constructor(options?: Options<K, V>);
        set(key: K, value: V, options?: { maxAge?: number }): boolean;
        get(key: K): V | undefined;
        delete(key: K): boolean;
        clear(): void;
        has(key: K): boolean;
        readonly length: number;
        entries(): IterableIterator<[K, V]>;
    }
} 