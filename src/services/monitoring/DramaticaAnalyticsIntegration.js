"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DramaticaAnalyticsIntegration = void 0;
class DramaticaAnalyticsIntegration {
    constructor() {
        this.analyticsEvents = [];
        this.performanceMetrics = [];
    }
    trackAnalysis(analysis) {
        const event = {
            name: 'dramatica_analysis_complete',
            category: 'analysis',
            timestamp: Date.now(),
            dramaticaContext: {
                analysisType: 'structure',
                confidence: analysis.structure.coherence,
                throughlineType: Object.keys(analysis.structure.throughlines)[0]
            },
            performance: {
                analysisTime: this.calculateAnalysisTime(analysis),
                complexityScore: this.calculateComplexityScore(analysis)
            },
            data: {
                throughlineCount: Object.keys(analysis.structure.throughlines).length,
                characterCount: analysis.characters.length,
                themeCount: analysis.themes.length
            }
        };
        this.analyticsEvents.push(event);
        this.trackToAnalytics(event);
    }
    trackPerformance(metrics) {
        this.performanceMetrics.push(metrics);
        if (this.shouldReportPerformance(metrics)) {
            this.reportPerformanceIssue(metrics);
        }
    }
    generateReport() {
        return {
            analytics: this.generateAnalyticsMetrics(),
            performance: this.generatePerformanceMetrics(),
            validation: this.generateValidationReport()
        };
    }
    generateAnalyticsMetrics() {
        const dramaticaMetrics = this.calculateDramaticaMetrics();
        return {
            sessionDuration: this.calculateSessionDuration(),
            pageViews: this.analyticsEvents.length,
            interactions: this.calculateInteractions(),
            dramatica: dramaticaMetrics
        };
    }
    calculateDramaticaMetrics() {
        return {
            analysisCount: this.analyticsEvents.length,
            averageAnalysisTime: this.calculateAverageAnalysisTime(),
            throughlineDistribution: this.calculateThroughlineDistribution(),
            characterArchetypeDistribution: this.calculateArchetypeDistribution()
        };
    }
    trackToAnalytics(event) {
        // Implementation of analytics tracking
        if (typeof window !== 'undefined' && window.gtag) {
            window.gtag('event', event.name, {
                event_category: event.category,
                event_label: event.dramaticaContext.analysisType,
                value: event.performance.complexityScore
            });
        }
    }
}
exports.DramaticaAnalyticsIntegration = DramaticaAnalyticsIntegration;
