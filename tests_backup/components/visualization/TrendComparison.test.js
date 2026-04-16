import { fireEvent, render, screen } from '../../../src/__tests__/utils/test-utils';
"use strict";
import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
;
import { TrendComparison } from '../../../components/visualization/TrendComparison';
import { monitoring } from '../../../services/monitoring';

// Mock dependencies
vi.mock('../../../services/monitoring');
vi.mock('../../../hooks/usePerformanceMonitor', () => ({
    usePerformanceMonitor: vi.fn()
}));

// Mock Chart.js
vi.mock('react-chartjs-2', () => ({
    Scatter: () => <div data-testid="mock-scatter-chart"/>
}));

describe('TrendComparison', () => {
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
            ]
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

    const mockCorrelations = [
        {
            sourceId: 'metric1',
            targetId: 'metric2',
            direction: 'negative',
            strength: 0.7,
            significance: 0.85,
            lag: 0
        },
        {
            sourceId: 'metric2',
            targetId: 'metric1',
            direction: 'positive',
            strength: 0.6,
            significance: 0.45,
            lag: 1
        }
    ];

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders correlation scatter plot and summary', () => {
        render(<TrendComparison trends={mockTrends} correlations={mockCorrelations} selectedMetric={null}/>);
        expect(screen.getByTestId('mock-scatter-chart')).toBeInTheDocument();
        expect(screen.getByText('High Significance')).toBeInTheDocument();
        expect(screen.getByText('Medium Significance')).toBeInTheDocument();
        expect(screen.getByText('Low Significance')).toBeInTheDocument();
    });

    it('filters correlations by selected metric', () => {
        render(<TrendComparison trends={mockTrends} correlations={mockCorrelations} selectedMetric="metric1"/>);
        // Should show both correlations as they both involve metric1
        expect(screen.getByText('2')).toBeInTheDocument(); // Total correlations
    });

    it('groups correlations by significance correctly', () => {
        render(<TrendComparison trends={mockTrends} correlations={mockCorrelations} selectedMetric={null}/>);
        // One high significance (>= 0.8)
        expect(screen.getByText('1')).toBeInTheDocument();
        // One medium significance (>= 0.5 && < 0.8)
        expect(screen.getByText('1')).toBeInTheDocument();
        // Zero low significance (< 0.5)
        expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('handles empty correlation data', () => {
        render(<TrendComparison trends={mockTrends} correlations={[]} selectedMetric={null}/>);
        expect(screen.getByText('No correlation data available')).toBeInTheDocument();
        expect(screen.getAllByText('0')).toHaveLength(3); // All significance levels should be 0
    });

    it('logs click events through monitoring', () => {
        render(<TrendComparison trends={mockTrends} correlations={mockCorrelations} selectedMetric={null}/>);
        // Simulate chart click
        const chart = screen.getByTestId('mock-scatter-chart');
        fireEvent.click(chart, {
            // Mock chart.js click event structure
            native: true,
            chart: {
                getElementsAtEventForMode: () => [{
                    datasetIndex: 0
                }]
            }
        });
        expect(monitoring.logEvent).toHaveBeenCalledWith('trend_correlation_clicked', expect.objectContaining({
            sourceId: mockCorrelations[0].sourceId,
            targetId: mockCorrelations[0].targetId,
            strength: mockCorrelations[0].strength
        }));
    });

    it('handles lagged correlations correctly', () => {
        const laggedCorrelation = {
            sourceId: 'metric1',
            targetId: 'metric2',
            direction: 'positive',
            strength: 0.8,
            significance: 0.9,
            lag: 2
        };
        render(<TrendComparison trends={mockTrends} correlations={[laggedCorrelation]} selectedMetric={null}/>);
        const chart = screen.getByTestId('mock-scatter-chart');
        const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
        // Check that data points are shifted by lag
        expect(chartData.datasets[0].data[0].x).toBe(mockTrends[0].dataPoints[0].value);
        expect(chartData.datasets[0].data[0].y).toBe(mockTrends[1].dataPoints[1].value);
    });

    it('applies correct styling based on correlation direction', () => {
        render(<TrendComparison trends={mockTrends} correlations={mockCorrelations} selectedMetric={null}/>);
        const chart = screen.getByTestId('mock-scatter-chart');
        const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
        // Positive correlation should be green
        expect(chartData.datasets[1].backgroundColor).toBe('rgba(16, 185, 129, 0.5)');
        // Negative correlation should be red
        expect(chartData.datasets[0].backgroundColor).toBe('rgba(239, 68, 68, 0.5)');
    });
});
