import { AnalyticsService, AnalyticsConfig } from '../../analytics/AnalyticsService';
import { AnalyticsEvent, PerformanceMetrics } from '../../analytics/UsageAnalytics';
import fetchMock from 'jest-fetch-mock';

describe('AnalyticsService', () => {
    let analyticsService: AnalyticsService;
    const config: AnalyticsConfig = {
        endpoint: 'http://analytics-api.test/events',
        batchSize: 3,
        flushInterval: 1000,
        retryAttempts: 3,
        retryDelay: 100
    };

    beforeEach(() => {
        fetchMock.resetMocks();
        analyticsService = AnalyticsService.getInstance(config);
        analyticsService.clearMetrics();
    });

    it('should track single event correctly', async () => {
        const event: AnalyticsEvent = {
            type: 'page_view',
            category: 'engagement',
            action: 'view',
            timestamp: new Date().toISOString()
        };

        fetchMock.mockResponseOnce(JSON.stringify({ success: true }));

        await analyticsService.trackEvent(event);
        expect(fetchMock).not.toHaveBeenCalled(); // Not called yet due to batching

        // Force flush
        await (analyticsService as any).flushEvents();
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string)).toContainEqual(
            expect.objectContaining({
                type: event.type,
                category: event.category,
                action: event.action
            })
        );
    });

    it('should batch multiple events correctly', async () => {
        const events: AnalyticsEvent[] = [
            {
                type: 'button_click',
                category: 'interaction',
                action: 'click',
                timestamp: new Date().toISOString()
            },
            {
                type: 'form_submit',
                category: 'conversion',
                action: 'submit',
                timestamp: new Date().toISOString()
            }
        ];

        fetchMock.mockResponseOnce(JSON.stringify({ success: true }));

        for (const event of events) {
            await analyticsService.trackEvent(event);
        }

        await (analyticsService as any).flushEvents();
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const sentEvents = JSON.parse(fetchMock.mock.calls[0][1]!.body as string);
        expect(sentEvents).toHaveLength(events.length);
    });

    it('should handle tracking errors gracefully', async () => {
        const event: AnalyticsEvent = {
            type: 'error_event',
            category: 'error',
            action: 'error',
            timestamp: new Date().toISOString()
        };

        fetchMock.mockRejectOnce(new Error('Network error'));

        await analyticsService.trackEvent(event);
        await (analyticsService as any).flushEvents();

        // Should retry
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const errorMetrics = analyticsService.getErrorMetrics();
        expect(errorMetrics.size).toBeGreaterThan(0);
    });

    it('should track user sessions correctly', async () => {
        const userId = 'test-user';
        const sessionId = analyticsService.startUserSession(userId);

        expect(sessionId).toBeDefined();
        expect((analyticsService as any).userSessions.get(sessionId)).toBeDefined();
        expect((analyticsService as any).userSessions.get(sessionId).userId).toBe(userId);

        await analyticsService.endUserSession(sessionId);
        expect((analyticsService as any).userSessions.get(sessionId)).toBeUndefined();
    });

    it('should manage AB tests correctly', () => {
        const testName = 'button_color_test';
        const variants = ['blue', 'green', 'red'];

        const test = analyticsService.startABTest(testName, variants);
        expect(test.name).toBe(testName);
        expect(variants).toContain(test.variant);

        analyticsService.trackABTestMetric(test.id, 'clicks', 5);
        expect(test.metrics.customMetrics['clicks']).toBe(5);

        analyticsService.endABTest(test.id);
        expect((analyticsService as any).activeTests.get(test.id)).toBeUndefined();
    });

    it('should track performance metrics correctly', () => {
        const navigationEntry = {
            entryType: 'navigation',
            name: 'navigation',
            startTime: 0,
            duration: 1000,
            requestStart: 100,
            responseStart: 200,
            domInteractive: 500,
            domComplete: 800,
            loadEventEnd: 1000
        } as PerformanceNavigationTiming;

        (analyticsService as any).trackPerformanceMetric(navigationEntry);

        const metrics = analyticsService.getPerformanceMetrics();
        const navigationMetrics = metrics.get('navigation');

        expect(navigationMetrics).toBeDefined();
        expect(navigationMetrics!.timeToFirstByte).toBe(100); // responseStart - requestStart
        expect(navigationMetrics!.domInteractive).toBe(500);
        expect(navigationMetrics!.domComplete).toBe(800);
        expect(navigationMetrics!.loadComplete).toBe(1000);
    });

    it('should retry failed event submissions', async () => {
        const event: AnalyticsEvent = {
            type: 'test',
            category: 'test',
            action: 'test',
            timestamp: new Date().toISOString()
        };

        // Mock first attempt to fail, second to succeed
        fetchMock
            .mockRejectOnce(new Error('Network error'))
            .mockResponseOnce(JSON.stringify({ success: true }));

        await analyticsService.trackEvent(event);
        await (analyticsService as any).flushEvents();

        // Should have retried
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('should validate events correctly', async () => {
        const invalidEvent = {
            type: 'test'
            // Missing required fields
        } as AnalyticsEvent;

        await expect(analyticsService.trackEvent(invalidEvent))
            .rejects
            .toThrow('Invalid event data');
    });

    it('should maintain event queue size limits', async () => {
        // Fill queue beyond limit
        const events = Array.from({ length: config.batchSize * 4 }, (_, i) => ({
            type: 'test',
            category: 'test',
            action: `test_${i}`,
            timestamp: new Date().toISOString()
        }));

        fetchMock.mockReject(new Error('Network error')); // Force queue to grow

        for (const event of events) {
            await analyticsService.trackEvent(event);
        }

        // Queue should be trimmed to batchSize * 3
        expect((analyticsService as any).eventQueue.length).toBeLessThanOrEqual(config.batchSize * 3);
    });

    it('should calculate metrics correctly', async () => {
        const sessionId = analyticsService.startUserSession('test-user');
        
        // Add some test events
        await analyticsService.trackEvent({
            type: 'test',
            category: 'test',
            action: 'test',
            timestamp: new Date().toISOString()
        });

        // Add some test errors
        await analyticsService.trackError(new Error('Test error'));

        // Verify metrics
        expect(analyticsService.getActiveUserSessions()).toBe(1);
        expect(analyticsService.getErrorMetrics().size).toBeGreaterThan(0);

        await analyticsService.endUserSession(sessionId);
        expect(analyticsService.getActiveUserSessions()).toBe(0);
    });
}); 