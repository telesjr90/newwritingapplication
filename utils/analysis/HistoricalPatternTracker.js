"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.HistoricalPatternTracker = void 0;
const tf = __importStar(require("@tensorflow/tfjs"));
class HistoricalPatternTracker {
    constructor(config = {}) {
        this.config = {
            minPatternDuration: 1000 * 60 * 60 * 24, // 1 day
            samplingInterval: 1000 * 60 * 15, // 15 minutes
            stabilityThreshold: 0.7,
            evolutionMetrics: ['strength', 'connectivity', 'influence'],
            ...config
        };
        this.patterns = new Map();
        this.timeseriesData = new Map();
    }
    async trackPattern(patternId, beliefs, relations, timestamp) {
        const existingPattern = this.patterns.get(patternId);
        const currentState = this.analyzeCurrentState(beliefs, relations);
        if (existingPattern) {
            await this.updatePattern(existingPattern, currentState, timestamp);
        }
        else {
            await this.createNewPattern(patternId, currentState, timestamp);
        }
        await this.updateTimeseriesData(patternId, currentState, timestamp);
    }
    async getPatternHistory(patternId, timeframe) {
        const pattern = this.patterns.get(patternId);
        if (!pattern)
            return null;
        if (timeframe) {
            return this.filterPatternByTimeframe(pattern, timeframe);
        }
        return pattern;
    }
    async analyzeEvolution(patternId) {
        const pattern = this.patterns.get(patternId);
        if (!pattern)
            throw new Error('Pattern not found');
        const timeseries = this.timeseriesData.get(patternId);
        if (!timeseries)
            throw new Error('No timeseries data available');
        return {
            trends: await this.analyzeTrends(pattern),
            stability: await this.calculateStability(pattern),
            predictions: await this.predictFutureState(pattern, timeseries),
            seasonality: await this.detectSeasonality(timeseries)
        };
    }
    async updatePattern(pattern, currentState, timestamp) {
        const changes = this.detectChanges(pattern.evolution[0].state, currentState);
        pattern.evolution.unshift({
            timestamp,
            state: currentState,
            changes
        });
        pattern.metrics = await this.updateMetrics(pattern, currentState);
        this.patterns.set(pattern.id, pattern);
    }
    async createNewPattern(patternId, state, timestamp) {
        const pattern = {
            id: patternId,
            type: this.determinePatternType(state),
            timeframe: {
                start: timestamp,
                end: timestamp
            },
            nodes: state.nodes,
            relations: state.relations,
            metrics: {
                strength: this.calculateInitialStrength(state),
                stability: 1.0,
                frequency: 1,
                duration: 0
            },
            evolution: [{
                    timestamp,
                    state,
                    changes: {
                        added: state.nodes,
                        removed: [],
                        modified: []
                    }
                }]
        };
        this.patterns.set(patternId, pattern);
    }
    async updateTimeseriesData(patternId, state, timestamp) {
        const metrics = Object.values(state.metrics);
        const newData = tf.tensor2d([[timestamp, ...metrics]]);
        const existing = this.timeseriesData.get(patternId);
        if (existing) {
            const updated = tf.concat([existing, newData]);
            existing.dispose();
            this.timeseriesData.set(patternId, updated);
        }
        else {
            this.timeseriesData.set(patternId, newData);
        }
    }
    async analyzeTrends(pattern) {
        const metrics = pattern.evolution.map(e => e.state.metrics);
        const trends = {};
        for (const metric of this.config.evolutionMetrics) {
            const values = metrics.map(m => m[metric]);
            trends[metric] = await this.calculateTrend(values);
        }
        return {
            metrics: trends,
            significance: this.calculateTrendSignificance(trends),
            confidence: this.calculateTrendConfidence(pattern)
        };
    }
    async predictFutureState(pattern, timeseries) {
        // Implement LSTM-based prediction
        return {
            nextState: null,
            confidence: 0,
            timeframe: { start: 0, end: 0 }
        };
    }
    detectSeasonality(timeseries) {
        // Implement seasonality detection
        return {
            cycles: [],
            strength: 0,
            confidence: 0
        };
    }
    calculateStability(pattern) {
        const changes = pattern.evolution
            .slice(1)
            .map(e => e.changes)
            .reduce((total, change) => total + change.added.length + change.removed.length + change.modified.length, 0);
        const totalNodes = pattern.nodes.length;
        const changeRate = changes / (pattern.evolution.length * totalNodes);
        return Math.max(0, 1 - changeRate);
    }
    detectChanges(previousState, currentState) {
        return {
            added: currentState.nodes.filter(n => !previousState.nodes.includes(n)),
            removed: previousState.nodes.filter(n => !currentState.nodes.includes(n)),
            modified: currentState.nodes.filter(n => previousState.nodes.includes(n) &&
                this.hasMetricsChanged(previousState.metrics[n], currentState.metrics[n]))
        };
    }
    hasMetricsChanged(previous, current) {
        return Object.entries(current).some(([key, value]) => Math.abs(value - (previous[key] || 0)) > 0.1);
    }
    filterPatternByTimeframe(pattern, timeframe) {
        return {
            ...pattern,
            evolution: pattern.evolution.filter(e => e.timestamp >= timeframe.start && e.timestamp <= timeframe.end)
        };
    }
}
exports.HistoricalPatternTracker = HistoricalPatternTracker;
