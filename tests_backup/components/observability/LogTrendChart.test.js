"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const LogTrendChart_1 = require("../../../components/observability/LogTrendChart");
const logging_1 = require("../../../services/logging");
// Mock Chart.js
vi.mock('react-chartjs-2', () => ({
    Line: ({ data, options }) => (<div data-testid="line-chart" data-chart={JSON.stringify({ data, options })}/>)
}));
describe('LogTrendChart', () => {
    const mockLogs = [
        {
            timestamp: Date.now(),
            level: logging_1.LogLevel.ERROR
        },
        {
            timestamp: Date.now() - 1000,
            level: logging_1.LogLevel.INFO
        },
        {
            timestamp: Date.now() - 2000,
            level: logging_1.LogLevel.WARN
        },
        {
            timestamp: Date.now() - 3000,
            level: logging_1.LogLevel.DEBUG
        }
    ];
    it('renders chart with correct title', () => {
        (0, react_2.render)(<LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>);
        expect(react_2.screen.getByText('Log Trends')).toBeInTheDocument();
    });
    it('creates correct data structure for chart', () => {
        (0, react_2.render)(<LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>);
        const chart = react_2.screen.getByTestId('line-chart');
        const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
        // Check datasets structure
        expect(chartData.data.datasets).toHaveLength(4); // One for each log level
        expect(chartData.data.datasets.map((d) => d.label)).toEqual([
            'ERROR',
            'WARN',
            'INFO',
            'DEBUG'
        ]);
    });
    it('applies correct colors for each log level', () => {
        (0, react_2.render)(<LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>);
        const chart = react_2.screen.getByTestId('line-chart');
        const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
        // Check colors
        const errorDataset = chartData.data.datasets.find((d) => d.label === 'ERROR');
        const warnDataset = chartData.data.datasets.find((d) => d.label === 'WARN');
        const infoDataset = chartData.data.datasets.find((d) => d.label === 'INFO');
        const debugDataset = chartData.data.datasets.find((d) => d.label === 'DEBUG');
        expect(errorDataset.borderColor).toContain('239, 68, 68'); // Red
        expect(warnDataset.borderColor).toContain('245, 158, 11'); // Orange
        expect(infoDataset.borderColor).toContain('59, 130, 246'); // Blue
        expect(debugDataset.borderColor).toContain('107, 114, 128'); // Gray
    });
    it('handles different time ranges correctly', () => {
        const { rerender } = (0, react_2.render)(<LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>);
        let chart = react_2.screen.getByTestId('line-chart');
        let chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
        const hourLabelsLength = chartData.data.labels.length;
        // Test 24h range
        rerender(<LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="24h"/>);
        chart = react_2.screen.getByTestId('line-chart');
        chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
        // Should still have same number of data points (20) but different time span
        expect(chartData.data.labels.length).toBe(hourLabelsLength);
    });
    it('handles empty logs array', () => {
        (0, react_2.render)(<LogTrendChart_1.LogTrendChart logs={[]} timeRange="1h"/>);
        const chart = react_2.screen.getByTestId('line-chart');
        const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
        // Should still create datasets but with zero values
        expect(chartData.data.datasets).toHaveLength(4);
        expect(chartData.data.datasets[0].data.every((v) => v === 0)).toBe(true);
    });
    it('configures chart options correctly', () => {
        (0, react_2.render)(<LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>);
        const chart = react_2.screen.getByTestId('line-chart');
        const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
        // Check chart options
        expect(chartData.options.responsive).toBe(true);
        expect(chartData.options.scales.y.beginAtZero).toBe(true);
        expect(chartData.options.scales.y.stacked).toBe(true);
        expect(chartData.options.plugins.tooltip.mode).toBe('index');
        expect(chartData.options.plugins.tooltip.intersect).toBe(false);
    });
    it('updates chart when logs change', () => {
        const { rerender } = (0, react_2.render)(<LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>);
        const initialChart = react_2.screen.getByTestId('line-chart');
        const initialData = JSON.parse(initialChart.getAttribute('data-chart') || '{}');
        // Add a new log
        const newLogs = [
            ...mockLogs,
            {
                timestamp: Date.now(),
                level: logging_1.LogLevel.ERROR
            }
        ];
        rerender(<LogTrendChart_1.LogTrendChart logs={newLogs} timeRange="1h"/>);
        const updatedChart = react_2.screen.getByTestId('line-chart');
        const updatedData = JSON.parse(updatedChart.getAttribute('data-chart') || '{}');
        // Data should be different after update
        expect(updatedData).not.toEqual(initialData);
    });
});
