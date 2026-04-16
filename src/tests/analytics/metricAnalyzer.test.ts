import { MetricAnalyzer } from '../../analytics/MetricAnalyzer';
import { PerformanceMetrics, ErrorMetric } from '../../analytics/types';

describe('MetricAnalyzer', () => {
    describe('aggregateMetrics', () => {
        it('should handle empty metrics array', () => {
            const result = MetricAnalyzer.aggregateMetrics([]);
            expect(result).toEqual({
                total: 0,
                average: 0,
                min: 0,
                max: 0,
                count: 0
            });
        });

        it('should correctly aggregate metrics', () => {
            const metrics = [1, 2, 3, 4, 5];
            const result = MetricAnalyzer.aggregateMetrics(metrics);
            expect(result).toEqual({
                total: 15,
                average: 3,
                min: 1,
                max: 5,
                count: 5
            });
        });
    });

    describe('analyzePerformanceMetrics', () => {
        it('should analyze performance metrics correctly', () => {
            const metrics = new Map<string, PerformanceMetrics>();
            metrics.set('page1', {
                timeToFirstByte: 100,
                domInteractive: 500,
                domComplete: 800,
                loadComplete: 1000
            });
            metrics.set('page2', {
                timeToFirstByte: 200,
                domInteractive: 600,
                domComplete: 900,
                loadComplete: 1200
            });

            const analysis = MetricAnalyzer.analyzePerformanceMetrics(metrics);

            expect(analysis.timeToFirstByte.average).toBe(150);
            expect(analysis.domInteractive.average).toBe(550);
            expect(analysis.domComplete.average).toBe(850);
            expect(analysis.loadComplete.average).toBe(1100);
        });
    });

    describe('analyzeErrorMetrics', () => {
        it('should analyze error metrics correctly', () => {
            const errors = new Map<string, ErrorMetric>();
            errors.set('error1', {
                errorType: 'TypeError',
                message: 'Cannot read property',
                timestamp: new Date().toISOString(),
                count: 5
            });
            errors.set('error2', {
                errorType: 'NetworkError',
                message: 'Failed to fetch',
                timestamp: new Date().toISOString(),
                count: 3
            });

            const analysis = MetricAnalyzer.analyzeErrorMetrics(errors);

            expect(analysis.totalErrors).toBe(8);
            expect(analysis.errorsByType.TypeError).toBe(5);
            expect(analysis.errorsByType.NetworkError).toBe(3);
            expect(analysis.topErrors[0].type).toBe('TypeError');
            expect(analysis.topErrors[0].count).toBe(5);
        });
    });

    describe('calculatePerformanceScore', () => {
        it('should calculate perfect score for good metrics', () => {
            const metrics: PerformanceMetrics = {
                timeToFirstByte: 50,
                domInteractive: 500,
                domComplete: 1000,
                loadComplete: 1500
            };

            const score = MetricAnalyzer.calculatePerformanceScore(metrics);
            expect(score).toBe(100);
        });

        it('should calculate poor score for bad metrics', () => {
            const metrics: PerformanceMetrics = {
                timeToFirstByte: 1000,
                domInteractive: 5000,
                domComplete: 8000,
                loadComplete: 10000
            };

            const score = MetricAnalyzer.calculatePerformanceScore(metrics);
            expect(score).toBe(0);
        });

        it('should calculate intermediate score for mixed metrics', () => {
            const metrics: PerformanceMetrics = {
                timeToFirstByte: 300,
                domInteractive: 2000,
                domComplete: 3500,
                loadComplete: 4000
            };

            const score = MetricAnalyzer.calculatePerformanceScore(metrics);
            expect(score).toBeGreaterThan(0);
            expect(score).toBeLessThan(100);
        });
    });

    describe('detectAnomalies', () => {
        it('should detect no anomalies in uniform data', () => {
            const metrics = [10, 11, 10, 9, 10, 11];
            const anomalies = MetricAnalyzer.detectAnomalies(metrics);
            expect(anomalies).toHaveLength(0);
        });

        it('should detect anomalies in data with outliers', () => {
            const metrics = [10, 11, 10, 50, 9, 10];
            const anomalies = MetricAnalyzer.detectAnomalies(metrics);
            expect(anomalies).toHaveLength(1);
            expect(anomalies[0].value).toBe(50);
        });

        it('should handle empty or small datasets', () => {
            expect(MetricAnalyzer.detectAnomalies([])).toHaveLength(0);
            expect(MetricAnalyzer.detectAnomalies([1])).toHaveLength(0);
        });
    });

    describe('calculateTrends', () => {
        it('should detect increasing trend', () => {
            const metrics = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
            const trend = MetricAnalyzer.calculateTrends(metrics);
            expect(trend.trend).toBe('increasing');
            expect(trend.slope).toBeGreaterThan(0);
        });

        it('should detect decreasing trend', () => {
            const metrics = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
            const trend = MetricAnalyzer.calculateTrends(metrics);
            expect(trend.trend).toBe('decreasing');
            expect(trend.slope).toBeLessThan(0);
        });

        it('should detect stable trend', () => {
            const metrics = [10, 10, 11, 9, 10, 10, 11, 9];
            const trend = MetricAnalyzer.calculateTrends(metrics);
            expect(trend.trend).toBe('stable');
            expect(Math.abs(trend.slope)).toBeLessThan(0.1);
        });

        it('should handle small datasets', () => {
            const metrics = [1, 2];
            const trend = MetricAnalyzer.calculateTrends(metrics);
            expect(trend.trend).toBe('stable');
            expect(trend.slope).toBe(0);
        });
    });
}); 