"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { performanceMonitoring } from '../../services/performanceMonitoring';
import { monitoring } from '../../services/monitoring';

// Mock monitoring service
vi.mock('../../services/monitoring');

// Mock Performance API
const mockPerformanceObserver = vi.fn();
const mockDisconnect = vi.fn();
const mockObserve = vi.fn();

class MockPerformanceObserver {
    constructor(callback) {
        this.observe = mockObserve;
        this.disconnect = mockDisconnect;
        mockPerformanceObserver(callback);
    }
}
global.PerformanceObserver = MockPerformanceObserver;

describe('PerformanceMonitoringService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        performanceMonitoring.cleanup();
    });

    it('initializes and sets up observers', () => {
        performanceMonitoring.initialize();
        expect(mockPerformanceObserver).toHaveBeenCalledTimes(5); // FCP, LCP, FID, CLS, LongTasks
        expect(mockObserve).toHaveBeenCalledTimes(5);
    });

    it('tracks First Contentful Paint', () => {
        performanceMonitoring.initialize();
        // Get the FCP callback
        const fcpCallback = mockPerformanceObserver.mock.calls[0][0];
        // Simulate FCP event
        fcpCallback({
            getEntries: () => [{
                name: 'first-contentful-paint',
                startTime: 1000,
                entryType: 'paint'
            }]
        });
        const metrics = performanceMonitoring.getMetrics();
        expect(metrics.fcp).toBe(1000);
    });

    it('tracks Largest Contentful Paint', () => {
        performanceMonitoring.initialize();
        const lcpCallback = mockPerformanceObserver.mock.calls[1][0];
        lcpCallback({
            getEntries: () => [{
                startTime: 2000,
                entryType: 'largest-contentful-paint'
            }]
        });
        const metrics = performanceMonitoring.getMetrics();
        expect(metrics.lcp).toBe(2000);
    });

    it('handles cleanup properly', () => {
        performanceMonitoring.initialize();
        performanceMonitoring.cleanup();
        expect(mockDisconnect).toHaveBeenCalled();
    });

    it('reports metrics to monitoring service', () => {
        performanceMonitoring.initialize();
        const lcpCallback = mockPerformanceObserver.mock.calls[1][0];
        lcpCallback({
            getEntries: () => [{
                startTime: 2000,
                entryType: 'largest-contentful-paint'
            }]
        });
        expect(monitoring.logMetrics).toHaveBeenCalledWith('LCP', {
            value: 2000,
            timestamp: expect.any(Number)
        });
    });
});
