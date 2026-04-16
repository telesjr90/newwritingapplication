"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MonitoringService } from '../../services/monitoring';
import { db } from '../../database';

vi.mock('../../database');

describe('Monitoring Service Integration', () => {
    let monitoringService;

    beforeEach(() => {
        vi.clearAllMocks();
        monitoringService = new MonitoringService();
    });

    afterEach(async () => {
        await monitoringService.clearMetrics();
    });

    it('tracks metrics successfully', async () => {
        const metric = {
            name: 'response_time',
            value: 100,
            tags: { endpoint: '/api/test' }
        };

        await monitoringService.trackMetric(metric);

        expect(db.metrics.insertOne).toHaveBeenCalledWith(expect.objectContaining({
            name: metric.name,
            value: metric.value,
            tags: metric.tags,
            timestamp: expect.any(Date)
        }));
    });

    it('calculates metric statistics', async () => {
        const metrics = [
            { name: 'response_time', value: 100 },
            { name: 'response_time', value: 200 },
            { name: 'response_time', value: 300 }
        ];

        for (const metric of metrics) {
            await monitoringService.trackMetric(metric);
        }

        const stats = await monitoringService.getMetricStats('response_time');
        expect(stats).toEqual({
            min: 100,
            max: 300,
            avg: 200,
            count: 3
        });
    });

    it('handles event logging', async () => {
        const event = {
            name: 'user_login',
            data: { userId: 'user123', success: true }
        };

        await monitoringService.logEvent(event.name, event.data);

        expect(db.events.insertOne).toHaveBeenCalledWith(expect.objectContaining({
            name: event.name,
            data: event.data,
            timestamp: expect.any(Date)
        }));
    });

    it('generates monitoring reports', async () => {
        const metrics = [
            { name: 'cpu_usage', value: 60, tags: { server: 'app1' } },
            { name: 'memory_usage', value: 80, tags: { server: 'app1' } },
            { name: 'disk_usage', value: 70, tags: { server: 'app1' } }
        ];

        for (const metric of metrics) {
            await monitoringService.trackMetric(metric);
        }

        const report = await monitoringService.generateReport();
        expect(report).toEqual(expect.objectContaining({
            metrics: expect.any(Object),
            timestamp: expect.any(Date),
            summary: expect.any(Object)
        }));
    });

    it('supports metric aggregation', async () => {
        const metrics = [
            { name: 'requests', value: 10, tags: { endpoint: '/api/users' } },
            { name: 'requests', value: 20, tags: { endpoint: '/api/users' } },
            { name: 'requests', value: 15, tags: { endpoint: '/api/posts' } }
        ];

        for (const metric of metrics) {
            await monitoringService.trackMetric(metric);
        }

        const aggregation = await monitoringService.aggregateMetrics('requests', 'endpoint');
        expect(aggregation).toEqual({
            '/api/users': 30,
            '/api/posts': 15
        });
    });

    it('handles metric thresholds', async () => {
        const threshold = {
            metric: 'error_rate',
            threshold: 5,
            condition: 'above'
        };

        await monitoringService.setThreshold(threshold);
        await monitoringService.trackMetric({
            name: 'error_rate',
            value: 6
        });

        expect(db.alerts.insertOne).toHaveBeenCalledWith(expect.objectContaining({
            metric: 'error_rate',
            value: 6,
            threshold: 5,
            timestamp: expect.any(Date)
        }));
    });

    it('supports real-time monitoring', async () => {
        const metrics = [];
        const unsubscribe = monitoringService.subscribe(metric => {
            metrics.push(metric);
        });

        await monitoringService.trackMetric({ name: 'cpu', value: 50 });
        await monitoringService.trackMetric({ name: 'memory', value: 70 });

        unsubscribe();
        await monitoringService.trackMetric({ name: 'disk', value: 60 });

        expect(metrics).toHaveLength(2);
        expect(metrics.map(m => m.name)).toEqual(['cpu', 'memory']);
    });

    it('handles metric queries', async () => {
        const now = new Date();
        const metrics = [
            { name: 'requests', value: 100, timestamp: new Date(now - 3000) },
            { name: 'requests', value: 200, timestamp: new Date(now - 2000) },
            { name: 'requests', value: 300, timestamp: new Date(now - 1000) }
        ];

        for (const metric of metrics) {
            await monitoringService.trackMetric(metric);
        }

        const results = await monitoringService.queryMetrics({
            name: 'requests',
            from: new Date(now - 2500),
            to: new Date(now)
        });

        expect(results).toHaveLength(2);
        expect(results.map(r => r.value)).toEqual([200, 300]);
    });

    it('supports custom monitoring dashboards', async () => {
        const dashboard = {
            name: 'System Overview',
            metrics: ['cpu', 'memory', 'disk'],
            layout: { columns: 3 }
        };

        await monitoringService.createDashboard(dashboard);
        const saved = await monitoringService.getDashboard(dashboard.name);

        expect(saved).toEqual(expect.objectContaining(dashboard));
    });

    it('handles monitoring alerts', async () => {
        const alert = {
            condition: 'cpu_usage > 90',
            action: 'notify',
            severity: 'high'
        };

        await monitoringService.setAlert(alert);
        await monitoringService.trackMetric({
            name: 'cpu_usage',
            value: 95
        });

        expect(db.alerts.insertOne).toHaveBeenCalledWith(expect.objectContaining({
            condition: alert.condition,
            triggered: true,
            value: 95,
            timestamp: expect.any(Date)
        }));
    });
}); 