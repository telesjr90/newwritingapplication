"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AnalyticsService } from '../../services/analytics';
import { monitoring } from '../../services/monitoring';
import { db } from '../../database';

vi.mock('../../services/monitoring');
vi.mock('../../database');

describe('Analytics Service Integration', () => {
    let analyticsService;

    beforeEach(() => {
        vi.clearAllMocks();
        analyticsService = new AnalyticsService();
    });

    it('tracks user events', async () => {
        const event = {
            type: 'page_view',
            userId: 'user123',
            page: '/dashboard',
            timestamp: new Date()
        };

        await analyticsService.trackEvent(event);

        expect(monitoring.logEvent).toHaveBeenCalledWith('analytics_event_tracked', expect.any(Object));
        expect(db.events.insertOne).toHaveBeenCalledWith(expect.objectContaining(event));
    });

    it('aggregates events by type', async () => {
        const events = [
            { type: 'page_view', userId: 'user1', page: '/home' },
            { type: 'page_view', userId: 'user2', page: '/home' },
            { type: 'click', userId: 'user1', element: 'button' }
        ];

        for (const event of events) {
            await analyticsService.trackEvent(event);
        }

        const aggregation = await analyticsService.aggregateByType();
        expect(aggregation).toEqual(expect.objectContaining({
            page_view: 2,
            click: 1
        }));
    });

    it('generates user activity report', async () => {
        const userId = 'user123';
        const events = [
            { type: 'login', userId, timestamp: new Date('2023-01-01') },
            { type: 'page_view', userId, page: '/dashboard', timestamp: new Date('2023-01-02') },
            { type: 'action', userId, action: 'download', timestamp: new Date('2023-01-03') }
        ];

        for (const event of events) {
            await analyticsService.trackEvent(event);
        }

        const report = await analyticsService.generateUserReport(userId);
        expect(report).toEqual({
            userId,
            eventCount: 3,
            firstActivity: events[0].timestamp,
            lastActivity: events[2].timestamp,
            eventTypes: ['login', 'page_view', 'action']
        });
    });

    it('calculates event metrics', async () => {
        const events = [
            { type: 'page_load', duration: 1000, timestamp: new Date() },
            { type: 'page_load', duration: 2000, timestamp: new Date() },
            { type: 'page_load', duration: 3000, timestamp: new Date() }
        ];

        for (const event of events) {
            await analyticsService.trackEvent(event);
        }

        const metrics = await analyticsService.calculateMetrics('page_load', 'duration');
        expect(metrics).toEqual({
            average: 2000,
            min: 1000,
            max: 3000,
            count: 3
        });
    });

    it('filters events by time range', async () => {
        const events = [
            { type: 'test', timestamp: new Date('2023-01-01') },
            { type: 'test', timestamp: new Date('2023-02-01') },
            { type: 'test', timestamp: new Date('2023-03-01') }
        ];

        for (const event of events) {
            await analyticsService.trackEvent(event);
        }

        const filteredEvents = await analyticsService.getEventsByTimeRange(
            new Date('2023-01-15'),
            new Date('2023-02-15')
        );

        expect(filteredEvents).toHaveLength(1);
        expect(filteredEvents[0].timestamp).toEqual(events[1].timestamp);
    });

    it('handles invalid event data', async () => {
        const invalidEvent = {
            type: 'test',
            userId: null,
            timestamp: 'invalid-date'
        };

        await expect(analyticsService.trackEvent(invalidEvent))
            .rejects.toThrow('Invalid event data');
        expect(monitoring.logEvent).toHaveBeenCalledWith('analytics_error', expect.any(Object));
    });

    it('generates trend analysis', async () => {
        const events = [
            { type: 'visit', count: 10, timestamp: new Date('2023-01-01') },
            { type: 'visit', count: 20, timestamp: new Date('2023-01-02') },
            { type: 'visit', count: 15, timestamp: new Date('2023-01-03') }
        ];

        for (const event of events) {
            await analyticsService.trackEvent(event);
        }

        const trend = await analyticsService.analyzeTrend('visit', 'count');
        expect(trend).toEqual({
            direction: 'up',
            changeRate: 0.5,
            dataPoints: events.map(e => e.count)
        });
    });

    it('segments users by activity', async () => {
        const events = [
            { userId: 'user1', type: 'login', count: 10 },
            { userId: 'user2', type: 'login', count: 2 },
            { userId: 'user3', type: 'login', count: 5 }
        ];

        for (const event of events) {
            await analyticsService.trackEvent(event);
        }

        const segments = await analyticsService.segmentUsers('login', 'count');
        expect(segments).toEqual({
            high: ['user1'],
            medium: ['user3'],
            low: ['user2']
        });
    });
});
