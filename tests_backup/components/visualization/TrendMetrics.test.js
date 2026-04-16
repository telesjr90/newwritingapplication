import { render, screen } from '../../../src/__tests__/utils/test-utils';
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
;
import { TrendMetrics } from '../../../components/visualization/TrendMetrics';

// Mock dependencies
vi.mock('../../../hooks/usePerformanceMonitor', () => ({
    usePerformanceMonitor: vi.fn()
}));

// Mock Chart.js
vi.mock('react-chartjs-2', () => ({
    Bar: () => <div data-testid="mock-bar-chart"/>
}));

describe('TrendMetrics', () => {
    const mockMetrics = [
        {
            id: 'metric1',
            name: 'Metric 1',
            category: 'category1',
            unit: 'units',
            currentValue: 100,
            historicalAverage: 90,
            target: 110,
            baseline: 85,
            volatility: 0.15
        },
        {
            id: 'metric2',
            name: 'Metric 2',
            category: 'category2',
            unit: 'percent',
            currentValue: 75,
            historicalAverage: 80,
            target: 85,
            baseline: 70,
            volatility: 0.1
        }
    ];

    it('renders metrics chart and statistics', () => {
        render(<TrendMetrics metrics={mockMetrics} selectedMetric={null}/>);
        expect(screen.getByTestId('mock-bar-chart')).toBeInTheDocument();
        expect(screen.getByText('Average Value')).toBeInTheDocument();
        expect(screen.getByText('Average Volatility')).toBeInTheDocument();
        expect(screen.getByText('Above Target')).toBeInTheDocument();
        expect(screen.getByText('Below Target')).toBeInTheDocument();
    });

    it('filters metrics by selected metric', () => {
        render(<TrendMetrics metrics={mockMetrics} selectedMetric="metric1"/>);
        // Should show correct average value for single metric
        expect(screen.getByText('100.00')).toBeInTheDocument();
    });

    it('calculates statistics correctly', () => {
        render(<TrendMetrics metrics={mockMetrics} selectedMetric={null}/>);
        // Average value: (100 + 75) / 2 = 87.50
        expect(screen.getByText('87.50')).toBeInTheDocument();
        // Average volatility: (0.15 + 0.1) / 2 * 100 = 12.5%
        expect(screen.getByText('12.5%')).toBeInTheDocument();
        // Above/Below target counts
        expect(screen.getByText('0')).toBeInTheDocument(); // Above target
        expect(screen.getByText('2')).toBeInTheDocument(); // Below target
    });

    it('handles empty metrics array', () => {
        render(<TrendMetrics metrics={[]} selectedMetric={null}/>);
        expect(screen.getByText('0.00')).toBeInTheDocument(); // Average value
        expect(screen.getByText('0.0%')).toBeInTheDocument(); // Average volatility
        expect(screen.getAllByText('0')).toHaveLength(2); // Above/Below target
    });
});
