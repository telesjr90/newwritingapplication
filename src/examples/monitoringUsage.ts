import { DramaticaMonitor } from '../monitoring/DramaticaMonitor';
import { DramaticaAnalyticsIntegration } from '../monitoring/DramaticaAnalyticsIntegration';

export function setupMonitoring() {
    const monitor = new DramaticaMonitor(
        {
            enabled: true,
            sampleRate: 1.0,
            errorThreshold: 0.1,
            dramaticaMonitoring: {
                enabled: true,
                performanceThresholds: {
                    analysisTime: 5000,
                    complexityLimit: 0.9
                },
                errorTracking: {
                    throughlineValidation: true,
                    characterConsistency: true,
                    quadBalance: true
                }
            }
        },
        {
            threshold: 0.8,
            interval: 1000,
            severity: 'medium',
            dramaticaAlerts: {
                throughlineImbalance: 0.7,
                characterInconsistency: 0.6,
                analysisTimeout: 5000
            }
        }
    );

    const analytics = new DramaticaAnalyticsIntegration();

    return {
        monitor,
        analytics,
        trackAnalysis: (analysis: DramaticaNarrativeAnalysis) => {
            const metrics = monitor.monitorAnalysis(analysis);
            analytics.trackAnalysis(analysis);
            analytics.trackPerformance(metrics.performance);
        }
    };
} 