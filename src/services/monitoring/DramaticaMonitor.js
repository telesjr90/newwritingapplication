"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DramaticaMonitor = void 0;
class DramaticaMonitor {
    constructor(config, alertConfig) {
        this.events = [];
        this.config = config;
        this.alertConfig = alertConfig;
        this.performanceThresholds = {
            analysisTime: {
                warning: 3000, // 3 seconds
                error: 5000 // 5 seconds
            },
            complexity: {
                warning: 0.7,
                error: 0.9
            },
            validation: {
                minThroughlineBalance: 0.8,
                minCharacterConsistency: 0.75,
                minThematicCoherence: 0.7
            }
        };
    }
    monitorAnalysis(analysis) {
        const startTime = performance.now();
        const metrics = {
            name: 'dramatica_analysis',
            value: 1,
            timestamp: Date.now(),
            analysisType: 'structure',
            confidence: this.calculateConfidence(analysis),
            performance: {
                processingTime: 0,
                memoryUsage: this.getCurrentMemoryUsage(),
                complexityScore: this.calculateComplexity(analysis)
            },
            validation: {
                throughlineBalance: this.validateThroughlines(analysis),
                characterConsistency: this.validateCharacters(analysis),
                thematicCoherence: this.validateThemes(analysis)
            }
        };
        metrics.performance.processingTime = performance.now() - startTime;
        this.trackEvent(metrics);
        this.checkAlerts(metrics);
        return metrics;
    }
    calculateConfidence(analysis) {
        // Implementation of confidence calculation
        const structureScore = analysis.structure.coherence;
        const characterScore = this.calculateCharacterScore(analysis);
        const themeScore = this.calculateThemeScore(analysis);
        return (structureScore + characterScore + themeScore) / 3;
    }
    trackEvent(metrics) {
        const event = {
            timestamp: Date.now(),
            type: 'analysis',
            data: metrics,
            context: {
                sessionId: this.generateSessionId(),
                environment: process.env.NODE_ENV
            }
        };
        this.events.push(event);
        this.pruneOldEvents();
    }
    checkAlerts(metrics) {
        if (metrics.performance.processingTime > this.performanceThresholds.analysisTime.error) {
            this.triggerAlert('error', 'Analysis time exceeded error threshold');
        }
        else if (metrics.performance.processingTime > this.performanceThresholds.analysisTime.warning) {
            this.triggerAlert('warning', 'Analysis time exceeded warning threshold');
        }
        // Check other thresholds
        this.validateThresholds(metrics);
    }
    validateThresholds(metrics) {
        const validations = [
            {
                value: metrics.validation.throughlineBalance,
                threshold: this.performanceThresholds.validation.minThroughlineBalance,
                message: 'Throughline balance below threshold'
            },
            {
                value: metrics.validation.characterConsistency,
                threshold: this.performanceThresholds.validation.minCharacterConsistency,
                message: 'Character consistency below threshold'
            },
            {
                value: metrics.validation.thematicCoherence,
                threshold: this.performanceThresholds.validation.minThematicCoherence,
                message: 'Thematic coherence below threshold'
            }
        ];
        validations.forEach(({ value, threshold, message }) => {
            if (value < threshold) {
                this.triggerAlert('warning', message);
            }
        });
    }
}
exports.DramaticaMonitor = DramaticaMonitor;
