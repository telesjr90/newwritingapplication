"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BeliefSystemCache = void 0;
class BeliefSystemCache {
    constructor(config = {}) {
        this.config = {
            defaultTTL: 5 * 60 * 1000, // 5 minutes
            maxSize: 1000,
            cleanupInterval: 60 * 1000, // 1 minute
            ...config
        };
        this.beliefs = new Map();
        this.relations = new Map();
        this.patterns = new Map();
        this.startCleanupTimer();
    }
    setBelief(id, belief, ttl) {
        this.enforceMaxSize(this.beliefs);
        const expiresAt = Date.now() + (ttl || this.config.defaultTTL);
        this.beliefs.set(id, {
            data: belief,
            timestamp: Date.now(),
            expiresAt
        });
    }
    getBelief(id) {
        const entry = this.beliefs.get(id);
        if (!entry || this.isExpired(entry)) {
            this.beliefs.delete(id);
            return null;
        }
        return entry.data;
    }
    setRelation(id, relation, ttl) {
        this.enforceMaxSize(this.relations);
        const expiresAt = Date.now() + (ttl || this.config.defaultTTL);
        this.relations.set(id, {
            data: relation,
            timestamp: Date.now(),
            expiresAt
        });
    }
    getRelation(id) {
        const entry = this.relations.get(id);
        if (!entry || this.isExpired(entry)) {
            this.relations.delete(id);
            return null;
        }
        return entry.data;
    }
    setPattern(key, pattern, ttl) {
        this.enforceMaxSize(this.patterns);
        const expiresAt = Date.now() + (ttl || this.config.defaultTTL);
        this.patterns.set(key, {
            data: pattern,
            timestamp: Date.now(),
            expiresAt
        });
    }
    getPattern(key) {
        const entry = this.patterns.get(key);
        if (!entry || this.isExpired(entry)) {
            this.patterns.delete(key);
            return null;
        }
        return entry.data;
    }
    clear() {
        this.beliefs.clear();
        this.relations.clear();
        this.patterns.clear();
    }
    dispose() {
        clearInterval(this.cleanupTimer);
        this.clear();
    }
    isExpired(entry) {
        return Date.now() > entry.expiresAt;
    }
    enforceMaxSize(cache) {
        if (cache.size >= this.config.maxSize) {
            const entriesToDelete = Array.from(cache.entries())
                .sort((a, b) => a[1].timestamp - b[1].timestamp)
                .slice(0, Math.floor(this.config.maxSize * 0.2)); // Remove oldest 20%
            entriesToDelete.forEach(([key]) => cache.delete(key));
        }
    }
    startCleanupTimer() {
        this.cleanupTimer = setInterval(() => {
            this.cleanup();
        }, this.config.cleanupInterval);
    }
    cleanup() {
        const now = Date.now();
        // Cleanup beliefs
        for (const [id, entry] of this.beliefs) {
            if (now > entry.expiresAt) {
                this.beliefs.delete(id);
            }
        }
        // Cleanup relations
        for (const [id, entry] of this.relations) {
            if (now > entry.expiresAt) {
                this.relations.delete(id);
            }
        }
        // Cleanup patterns
        for (const [key, entry] of this.patterns) {
            if (now > entry.expiresAt) {
                this.patterns.delete(key);
            }
        }
    }
}
exports.BeliefSystemCache = BeliefSystemCache;
