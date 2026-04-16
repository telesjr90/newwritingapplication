"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PerformanceService } from '../../services/performance';
import { monitoring } from '../../services/monitoring';
import { db } from '../../database';

vi.mock('../../services/monitoring');
vi.mock('../../database');

describe('Performance Service Integration', () => {
    let performanceService;

    beforeEach(() => {
        vi.clearAllMocks();
        performanceService = new PerformanceService();
    });

    it('measures operation duration', async () => {
        const operation = async () => {
            await new Promise(resolve => setTimeout(resolve, 100));
            return 'result';
        };

        const { duration, result } = await performanceService.measure(operation);

        expect(duration).toBeGreaterThanOrEqual(100);
        expect(result).toBe('result');
        expect(monitoring.logEvent).toHaveBeenCalledWith('performance_measure', expect.any(Object));
    });

    it('tracks resource usage', async () => {
        const resourceMetrics = await performanceService.trackResourceUsage();

        expect(resourceMetrics).toEqual(expect.objectContaining({
            cpu: expect.any(Number),
            memory: expect.any(Number),
            heap: expect.any(Object)
        }));
        expect(db.metrics.insertOne).toHaveBeenCalled();
    });

    it('monitors response times', async () => {
        const endpoint = '/api/test';
        const responseTime = 150;

        await performanceService.trackResponseTime(endpoint, responseTime);

        expect(db.metrics.insertOne).toHaveBeenCalledWith(expect.objectContaining({
            type: 'response_time',
            endpoint,
            value: responseTime
        }));
    });

    it('generates performance reports', async () => {
        const metrics = [
            { type: 'response_time', endpoint: '/api/users', value: 100 },
            { type: 'response_time', endpoint: '/api/users', value: 150 },
            { type: 'response_time', endpoint: '/api/posts', value: 200 }
        ];

        for (const metric of metrics) {
            await performanceService.trackResponseTime(metric.endpoint, metric.value);
        }

        const report = await performanceService.generateReport();
        expect(report).toEqual(expect.objectContaining({
            summary: expect.any(Object),
            endpoints: expect.any(Object),
            timestamp: expect.any(Date)
        }));
    });

    it('identifies performance bottlenecks', async () => {
        const operations = [
            { name: 'db_query', duration: 300 },
            { name: 'api_call', duration: 500 },
            { name: 'processing', duration: 100 }
        ];

        for (const op of operations) {
            await performanceService.trackOperation(op.name, op.duration);
        }

        const bottlenecks = await performanceService.identifyBottlenecks();
        expect(bottlenecks[0]).toEqual(expect.objectContaining({
            name: 'api_call',
            duration: 500
        }));
    });

    it('tracks memory leaks', async () => {
        const initialMemory = await performanceService.trackMemoryUsage();
        
        // Simulate memory allocation
        const array = new Array(1000000).fill('test');
        
        const currentMemory = await performanceService.trackMemoryUsage();
        const leaks = await performanceService.detectMemoryLeaks();

        expect(currentMemory.heapUsed).toBeGreaterThan(initialMemory.heapUsed);
        expect(leaks).toEqual(expect.arrayContaining([
            expect.objectContaining({
                type: 'heap_growth',
                severity: expect.any(String)
            })
        ]));
    });

    it('analyzes performance trends', async () => {
        const metrics = Array(24).fill(null).map((_, i) => ({
            timestamp: new Date(Date.now() - i * 3600000),
            value: 100 + Math.random() * 50
        }));

        for (const metric of metrics) {
            await performanceService.trackMetric('response_time', metric.value, metric.timestamp);
        }

        const trends = await performanceService.analyzeTrends('response_time');
        expect(trends).toEqual(expect.objectContaining({
            trend: expect.any(String),
            average: expect.any(Number),
            percentiles: expect.any(Object)
        }));
    });

    it('handles concurrent performance monitoring', async () => {
        const operations = Array(10).fill(null).map((_, i) => ({
            name: `operation_${i}`,
            duration: 100 + i * 10
        }));

        await Promise.all(operations.map(op => 
            performanceService.trackOperation(op.name, op.duration)
        ));

        const metrics = await performanceService.getMetrics();
        expect(metrics).toHaveLength(10);
        expect(metrics.map(m => m.name)).toEqual(
            expect.arrayContaining(operations.map(op => op.name))
        );
    });

    it('supports custom performance markers', async () => {
        await performanceService.mark('start');
        await new Promise(resolve => setTimeout(resolve, 100));
        await performanceService.mark('end');

        const measurement = await performanceService.measure('start', 'end');
        expect(measurement.duration).toBeGreaterThanOrEqual(100);
    });

    it('tracks performance by user segment', async () => {
        const segments = ['premium', 'basic'];
        const metrics = segments.flatMap(segment => 
            Array(5).fill(null).map(() => ({
                segment,
                responseTime: 100 + Math.random() * 100
            }))
        );

        for (const metric of metrics) {
            await performanceService.trackSegmentMetric(
                metric.segment,
                'response_time',
                metric.responseTime
            );
        }

        const analysis = await performanceService.analyzeSegmentPerformance();
        expect(analysis).toEqual(expect.objectContaining({
            premium: expect.any(Object),
            basic: expect.any(Object)
        }));
    });
});
