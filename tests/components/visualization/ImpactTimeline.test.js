import { fireEvent, render, screen } from '../../../src/__tests__/utils/test-utils';
"use strict";
import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
;
import { ImpactTimeline } from '../../../components/visualization/ImpactTimeline';
import { monitoring } from '../../../services/monitoring';

// Mock dependencies
vi.mock('../../../services/monitoring');
vi.mock('../../../hooks/usePerformanceMonitor', () => ({
    usePerformanceMonitor: vi.fn()
}));

// Mock Chart.js to avoid canvas issues
vi.mock('react-chartjs-2', () => ({
    Line: () => <div data-testid="mock-line-chart"/>
}));

describe('ImpactTimeline', () => {
    const mockTimeline = [
        {
            id: '1',
            type: 'onset',
            date: new Date('2024-01-01'),
            category: 'category1',
            description: 'Initial impact',
            magnitude: 0.5,
            indicators: [
                { name: 'Indicator 1', value: 10, unit: '%' }
            ]
        },
        {
            id: '2',
            type: 'peak',
            date: new Date('2024-01-15'),
            category: 'category1',
            description: 'Peak impact',
            magnitude: 0.8,
            indicators: [
                { name: 'Indicator 1', value: 25, unit: '%' }
            ]
        },
        {
            id: '3',
            type: 'mitigation',
            date: new Date('2024-02-01'),
            category: 'category2',
            description: 'Mitigation effort',
            magnitude: 0.3,
            indicators: [
                { name: 'Indicator 1', value: 15, unit: '%' }
            ]
        }
    ];

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders timeline chart and summaries', () => {
        render(<ImpactTimeline timeline={mockTimeline} selectedCategory={null}/>);
        // Check if chart is rendered
        expect(screen.getByTestId('mock-line-chart')).toBeInTheDocument();
        // Check event type summaries
        expect(screen.getByText('Onset')).toBeInTheDocument();
        expect(screen.getByText('Peak')).toBeInTheDocument();
        expect(screen.getByText('Mitigation')).toBeInTheDocument();
        // Check counts
        expect(screen.getByText('1')).toBeInTheDocument(); // Onset count
        expect(screen.getByText('1')).toBeInTheDocument(); // Peak count
        expect(screen.getByText('1')).toBeInTheDocument(); // Mitigation count
    });

    it('filters timeline by selected category', () => {
        const { rerender } = render(<ImpactTimeline timeline={mockTimeline} selectedCategory="category1"/>);
        // Check filtered total events
        expect(screen.getByText('2')).toBeInTheDocument(); // Total events for category1

        // Rerender with different category
        rerender(<ImpactTimeline timeline={mockTimeline} selectedCategory="category2"/>);
        // Check updated filtered total events
        expect(screen.getByText('1')).toBeInTheDocument(); // Total events for category2
    });

    it('calculates cumulative impact correctly', () => {
        render(<ImpactTimeline timeline={mockTimeline} selectedCategory={null}/>);
        // Total cumulative impact should be sum of all magnitudes
        const expectedCumulative = mockTimeline
            .reduce((sum, event) => sum + event.magnitude, 0)
            .toFixed(2);
        expect(screen.getByText(expectedCumulative)).toBeInTheDocument();
    });

    it('logs click events through monitoring', () => {
        render(<ImpactTimeline timeline={mockTimeline} selectedCategory={null}/>);
        // Simulate chart click
        const chart = screen.getByTestId('mock-line-chart');
        fireEvent.click(chart, {
            // Mock chart.js click event structure
            native: true,
            chart: {
                getElementsAtEventForMode: () => [{
                    index: 0,
                    datasetIndex: 0
                }]
            }
        });
        expect(monitoring.logEvent).toHaveBeenCalledWith('impact_timeline_event_clicked', expect.objectContaining({
            eventId: mockTimeline[0].id,
            type: mockTimeline[0].type,
            category: mockTimeline[0].category
        }));
    });

    it('handles empty timeline gracefully', () => {
        render(<ImpactTimeline timeline={[]} selectedCategory={null}/>);
        // Should show zeros for all counts
        const zeros = screen.getAllByText('0');
        expect(zeros).toHaveLength(7); // 5 event types + total events + cumulative impact
    });

    it('applies correct color coding for event types', () => {
        render(<ImpactTimeline timeline={mockTimeline} selectedCategory={null}/>);
        // Check color classes for different event types
        expect(screen.getByText('Onset')).toHaveClass('text-green-600');
        expect(screen.getByText('Peak')).toHaveClass('text-red-600');
        expect(screen.getByText('Mitigation')).toHaveClass('text-purple-600');
    });
});
