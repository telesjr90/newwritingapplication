"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { monitoring } from '../../services/monitoring';
import { performanceMonitoring } from '../../services/performanceMonitoring';

// Mock performance monitoring service
vi.mock('../../services/performanceMonitoring', () => ({
    performanceMonitoring: {
        onMetric: vi.fn()
    }
}));

describe('Monitoring Service', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        monitoring.resetMetrics();
    });

    it('logs events with metadata', () => {
        const eventName = 'test_event';
        const metadata = { userId: '123', action: 'login' };
        monitoring.logEvent(eventName, metadata);

        const events = monitoring.getEvents();
        expect(events).toHaveLength(1);
        expect(events[0]).toEqual({
            name: eventName,
            metadata,
            timestamp: expect.any(Number)
        });
    });

    it('logs metrics with values', () => {
        monitoring.logMetric('response_time', 100);
        monitoring.logMetric('memory_usage', 1024);

        const metrics = monitoring.getMetrics();
        expect(metrics['response_time']).toBe(100);
        expect(metrics['memory_usage']).toBe(1024);
    });

    it('calculates metric statistics', () => {
        monitoring.logMetric('response_time', 100);
        monitoring.logMetric('response_time', 200);
        monitoring.logMetric('response_time', 300);

        const stats = monitoring.getMetricStats('response_time');
        expect(stats).toEqual({
            min: 100,
            max: 300,
            avg: 200,
            count: 3
        });
    });

    it('handles unknown metric statistics', () => {
        const stats = monitoring.getMetricStats('unknown_metric');
        expect(stats).toEqual({
            min: 0,
            max: 0,
            avg: 0,
            count: 0
        });
    });

    it('resets metrics correctly', () => {
        monitoring.logMetric('test_metric', 100);
        monitoring.resetMetrics();

        const metrics = monitoring.getMetrics();
        expect(Object.keys(metrics)).toHaveLength(0);
    });

    it('supports metric subscriptions', () => {
        const mockSubscriber = vi.fn();
        monitoring.subscribeToMetric('cpu_usage', mockSubscriber);

        monitoring.logMetric('cpu_usage', 75);
        expect(mockSubscriber).toHaveBeenCalledWith(75);
    });

    it('handles multiple metric subscribers', () => {
        const subscriber1 = vi.fn();
        const subscriber2 = vi.fn();

        monitoring.subscribeToMetric('memory_usage', subscriber1);
        monitoring.subscribeToMetric('memory_usage', subscriber2);

        monitoring.logMetric('memory_usage', 2048);

        expect(subscriber1).toHaveBeenCalledWith(2048);
        expect(subscriber2).toHaveBeenCalledWith(2048);
    });

    it('unsubscribes from metrics correctly', () => {
        const subscriber = vi.fn();
        const unsubscribe = monitoring.subscribeToMetric('test_metric', subscriber);

        unsubscribe();
        monitoring.logMetric('test_metric', 100);

        expect(subscriber).not.toHaveBeenCalled();
    });

    it('notifies performance monitoring service', () => {
        monitoring.logMetric('page_load_time', 1500);
        expect(performanceMonitoring.onMetric).toHaveBeenCalledWith('page_load_time', 1500);
    });

    it('handles error events', () => {
        const error = new Error('Test error');
        monitoring.logError(error);

        const events = monitoring.getEvents();
        expect(events).toHaveLength(1);
        expect(events[0]).toEqual({
            name: 'error',
            metadata: {
                message: 'Test error',
                stack: expect.any(String)
            },
            timestamp: expect.any(Number)
        });
    });

    it('tracks event counts', () => {
        monitoring.logEvent('user_login');
        monitoring.logEvent('user_login');
        monitoring.logEvent('user_logout');

        const counts = monitoring.getEventCounts();
        expect(counts['user_login']).toBe(2);
        expect(counts['user_logout']).toBe(1);
    });
});
