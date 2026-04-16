import { ResolutionMetricsCalculator } from '../utils/resolutionMetricsCalculator';
import { MetricsAnalysis } from '../utils/metricsAnalysis';

describe('Resolution Metrics System', () => {
    const calculator = new ResolutionMetricsCalculator();

    test('calculates comprehensive effectiveness metrics', async () => {
        const resolution = createTestResolution();
        const pathway = createTestPathway();
        const impact = createTestImpact();
        const context = createTestContext();

        const metrics = await calculator.calculateMetrics(
            resolution,
            pathway,
            impact,
            context
        );

        expect(metrics.effectiveness.overall).toBeGreaterThan(0);
        expect(metrics.effectiveness.components.logicalCoherence).toBeDefined();
        expect(metrics.effectiveness.contextualFactors.timing).toBeDefined();
    });

    test('evaluates psychological impact accurately', async () => {
        const metrics = await calculator.calculateMetrics(
            createTestResolution(),
            createTestPathway(),
            createTestImpact(),
            createTestContext()
        );

        expect(metrics.impact.psychological.emotionalResonance).toBeGreaterThan(0);
        expect(metrics.impact.psychological.characterGrowth).toBeDefined();
        expect(metrics.impact.psychological.relationshipDevelopment).toBeDefined();
    });

    test('measures dramatic effectiveness', async () => {
        const metrics = await calculator.calculateMetrics(
            createTestResolution(),
            createTestPathway(),
            createTestImpact(),
            createTestContext()
        );

        expect(metrics.dramatic.tension.build).toBeGreaterThan(0);
        expect(metrics.dramatic.conflict.resolution).toBeGreaterThan(0);
        expect(metrics.dramatic.dramaticaAlignment.throughline).toBeGreaterThan(0);
    });
}); 