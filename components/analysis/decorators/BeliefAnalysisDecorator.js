"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggingDecorator = exports.ValidationDecorator = exports.CachingDecorator = exports.PerformanceMonitoringDecorator = exports.BeliefAnalysisDecorator = void 0;
// Base decorator class
class BeliefAnalysisDecorator {
    constructor(component) {
        this.component = component;
    }
    async analyze(beliefs, relations) {
        return this.component.analyze(beliefs, relations);
    }
    getName() {
        return this.component.getName();
    }
    getVersion() {
        return this.component.getVersion();
    }
}
exports.BeliefAnalysisDecorator = BeliefAnalysisDecorator;
// Concrete decorators
class PerformanceMonitoringDecorator extends BeliefAnalysisDecorator {
    async analyze(beliefs, relations) {
        const startTime = performance.now();
        try {
            const result = await this.component.analyze(beliefs, relations);
            const duration = performance.now() - startTime;
            return {
                ...result,
                metadata: {
                    ...result.metadata,
                    duration,
                    performanceMetrics: {
                        executionTime: duration,
                        memoryUsage: process.memoryUsage(),
                        inputSize: beliefs.length + relations.length
                    }
                }
            };
        }
        catch (error) {
            console.error('Analysis failed:', error);
            throw error;
        }
    }
}
exports.PerformanceMonitoringDecorator = PerformanceMonitoringDecorator;
class CachingDecorator extends BeliefAnalysisDecorator {
    constructor(component, cacheDuration = 5 * 60 * 1000) {
        super(component);
        this.cache = new Map();
        this.cacheDuration = cacheDuration;
    }
    async analyze(beliefs, relations) {
        const cacheKey = this.generateCacheKey(beliefs, relations);
        const cachedResult = this.cache.get(cacheKey);
        if (cachedResult && this.isCacheValid(cachedResult.timestamp)) {
            return cachedResult.result;
        }
        const result = await this.component.analyze(beliefs, relations);
        this.cache.set(cacheKey, { result, timestamp: Date.now() });
        return result;
    }
    generateCacheKey(beliefs, relations) {
        return createHash('sha256')
            .update(JSON.stringify({ beliefs, relations }))
            .digest('hex');
    }
    isCacheValid(timestamp) {
        return Date.now() - timestamp < this.cacheDuration;
    }
}
exports.CachingDecorator = CachingDecorator;
class ValidationDecorator extends BeliefAnalysisDecorator {
    async analyze(beliefs, relations) {
        this.validateInput(beliefs, relations);
        const result = await this.component.analyze(beliefs, relations);
        this.validateOutput(result);
        return result;
    }
    validateInput(beliefs, relations) {
        if (!Array.isArray(beliefs) || !Array.isArray(relations)) {
            throw new Error('Invalid input: beliefs and relations must be arrays');
        }
        beliefs.forEach(belief => {
            if (!belief.id || typeof belief.strength !== 'number') {
                throw new Error(`Invalid belief structure: ${JSON.stringify(belief)}`);
            }
        });
        relations.forEach(relation => {
            if (!relation.sourceId || !relation.targetId) {
                throw new Error(`Invalid relation structure: ${JSON.stringify(relation)}`);
            }
        });
    }
    validateOutput(result) {
        if (!result.insights || !Array.isArray(result.insights)) {
            throw new Error('Invalid analysis result: missing insights array');
        }
        result.insights.forEach(insight => {
            if (!insight.type || typeof insight.confidence !== 'number') {
                throw new Error(`Invalid insight structure: ${JSON.stringify(insight)}`);
            }
        });
    }
}
exports.ValidationDecorator = ValidationDecorator;
class LoggingDecorator extends BeliefAnalysisDecorator {
    constructor(component, logPrefix = 'BeliefAnalysis') {
        super(component);
        this.logPrefix = logPrefix;
    }
    async analyze(beliefs, relations) {
        console.log(`${this.logPrefix}: Starting analysis with ${beliefs.length} beliefs and ${relations.length} relations`);
        try {
            const result = await this.component.analyze(beliefs, relations);
            console.log(`${this.logPrefix}: Analysis completed with ${result.insights.length} insights`);
            return result;
        }
        catch (error) {
            console.error(`${this.logPrefix}: Analysis failed`, error);
            throw error;
        }
    }
}
exports.LoggingDecorator = LoggingDecorator;
