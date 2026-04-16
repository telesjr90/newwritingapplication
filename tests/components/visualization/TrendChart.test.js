import { fireEvent, render, screen } from '../../../src/__tests__/utils/test-utils';
"use strict";
import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
;
import { TrendChart } from '../../../components/visualization/TrendChart';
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

describe('TrendChart', () => {
    const mockTrends = [
        {
            id: '1',
            name: 'Trend 1',
            description: 'Test trend 1',
            metricId: 'metric1',
            direction: 'increasing',
            confidence: 0.8,
            dataPoints: [
                { timestamp: new Date('2024-01-01'), value: 10, volatility: 0.1 },
                { timestamp: new Date('2024-01-02'), value: 15, volatility: 0.2 }
            ],
            seasonality: {
                pattern: 'daily',
                strength: 0.7
            }
        },
        {
            id: '2',
            name: 'Trend 2',
            description: 'Test trend 2',
            metricId: 'metric2',
            direction: 'decreasing',
            confidence: 0.6,
            dataPoints: [
                { timestamp: new Date('2024-01-01'), value: 20, volatility: 0.2 },
                { timestamp: new Date('2024-01-02'), value: 18, volatility: 0.1 }
            ]
        }
    ];

    const mockSelect = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders chart with trend data', () => {
        render(<TrendChart trends={mockTrends} selectedMetric={null} onMetricSelect={mockSelect}/>);
        expect(screen.getByTestId('mock-line-chart')).toBeInTheDocument();
    });

    it('handles metric selection', () => {
        render(<TrendChart trends={mockTrends} selectedMetric={null} onMetricSelect={mockSelect}/>);
        // Simulate chart click
        const chart = screen.getByTestId('mock-line-chart');
        fireEvent.click(chart, {
            // Mock chart.js click event structure
            native: true,
            chart: {
                getElementsAtEventForMode: () => [{
                    datasetIndex: 0
                }]
            }
        });
        expect(mockSelect).toHaveBeenCalledWith('metric1');
        expect(monitoring.logEvent).toHaveBeenCalledWith('trend_chart_clicked', expect.objectContaining({
            trendId: mockTrends[0].id,
            metricId: mockTrends[0].metricId
        }));
    });

    it('handles empty trend data', () => {
        render(<TrendChart trends={[]} selectedMetric={null} onMetricSelect={mockSelect}/>);
        expect(screen.getByText('No trend data available')).toBeInTheDocument();
    });

    it('applies correct styling for selected metric', () => {
        const { rerender } = render(<TrendChart trends={mockTrends} selectedMetric="metric1" onMetricSelect={mockSelect}/>);
        // Check that selected metric has thicker border
        const chart = screen.getByTestId('mock-line-chart');
        expect(chart).toHaveAttribute('data-chart');
        const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
        expect(chartData.datasets[0].borderWidth).toBe(3);
        expect(chartData.datasets[1].borderWidth).toBe(1);

        // Rerender with different selection
        rerender(<TrendChart trends={mockTrends} selectedMetric="metric2" onMetricSelect={mockSelect}/>);
        const updatedChartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
        expect(updatedChartData.datasets[0].borderWidth).toBe(1);
        expect(updatedChartData.datasets[1].borderWidth).toBe(3);
    });

    it('sorts data points by timestamp', () => {
        const unsortedTrends = [{
            ...mockTrends[0],
            dataPoints: [
                { timestamp: new Date('2024-01-02'), value: 15, volatility: 0.2 },
                { timestamp: new Date('2024-01-01'), value: 10, volatility: 0.1 }
            ]
        }];
        render(<TrendChart trends={unsortedTrends} selectedMetric={null} onMetricSelect={mockSelect}/>);
        const chart = screen.getByTestId('mock-line-chart');
        const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
        expect(chartData.datasets[0].data[0]).toBe(10);
        expect(chartData.datasets[0].data[1]).toBe(15);
    });
});
