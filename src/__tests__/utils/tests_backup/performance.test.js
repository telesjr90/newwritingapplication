"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { PerformanceMonitor } from '../../utils/performance/PerformanceMonitor';

describe('Performance Monitor', () => {
    let monitor;

    beforeEach(() => {
        vi.useFakeTimers();
        monitor = new PerformanceMonitor();
    });

    afterEach(() => {
        vi.useRealTimers();
        monitor.dispose();
    });

    it('should track performance metrics', () => {
        monitor.startTracking('test-operation');
        vi.advanceTimersByTime(100);
        const metrics = monitor.stopTracking('test-operation');

        expect(metrics.duration).toBe(100);
        expect(metrics.operation).toBe('test-operation');
    });

    it('should handle multiple operations', () => {
        monitor.startTracking('op1');
        vi.advanceTimersByTime(50);
        monitor.startTracking('op2');
        vi.advanceTimersByTime(50);
        
        const metrics1 = monitor.stopTracking('op1');
        const metrics2 = monitor.stopTracking('op2');

        expect(metrics1.duration).toBe(100);
        expect(metrics2.duration).toBe(50);
    });

    it('should collect performance data over time', () => {
        monitor.startTracking('periodic-check');
        vi.advanceTimersByTime(60000); // 1 minute
        const data = monitor.getPerformanceData();

        expect(data.length).toBeGreaterThan(0);
        expect(data[0]).toHaveProperty('timestamp');
        expect(data[0]).toHaveProperty('metrics');
    });
});
