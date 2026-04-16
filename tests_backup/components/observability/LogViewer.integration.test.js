"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const LogViewer_1 = require("../../../components/observability/LogViewer");
const LogTrendChart_1 = require("../../../components/observability/LogTrendChart");
const logging_1 = require("../../../services/logging");
// Mock dependencies
vi.mock('../../../services/logging');
vi.mock('react-chartjs-2', () => ({
    Line: ({ data, options }) => (<div data-testid="line-chart" data-chart={JSON.stringify({ data, options })}/>)
}));
describe('LogViewer Integration', () => {
    const mockLogs = [
        {
            level: logging_1.LogLevel.ERROR,
            message: 'Test error message',
            timestamp: Date.now(),
            context: { error: 'Test error' },
            userId: 'user1'
        },
        {
            level: logging_1.LogLevel.INFO,
            message: 'Test info message',
            timestamp: Date.now() - 1000,
            context: { data: 'Test data' },
            userId: 'user2'
        },
        {
            level: logging_1.LogLevel.WARN,
            message: 'Test warning message',
            timestamp: Date.now() - 2000,
            context: { warning: 'Test warning' },
            userId: 'user3'
        }
    ];
    beforeEach(() => {
        vi.clearAllMocks();
        logging_1.logging.getLogs.mockReturnValue(mockLogs);
    });
    describe('LogViewer and LogTrendChart Integration', () => {
        it('updates trend chart when log filters change', () => {
            (0, react_2.render)(<div>
          <LogViewer_1.LogViewer />
          <LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>
        </div>);
            // Initial state
            const chart = react_2.screen.getByTestId('line-chart');
            const initialChartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
            // Apply filter for ERROR logs
            react_2.fireEvent.change(react_2.screen.getByRole('combobox', { name: /level/i }), {
                target: { value: logging_1.LogLevel.ERROR }
            });
            // Chart should update to show only ERROR logs
            const updatedChartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
            expect(updatedChartData).not.toEqual(initialChartData);
            // Verify ERROR dataset has data while others are zero
            const errorDataset = updatedChartData.data.datasets.find((d) => d.label === 'ERROR');
            const otherDatasets = updatedChartData.data.datasets.filter((d) => d.label !== 'ERROR');
            expect(errorDataset.data.some((v) => v > 0)).toBe(true);
            expect(otherDatasets.every((d) => d.data.every((v) => v === 0))).toBe(true);
        });
        it('synchronizes time range between components', () => {
            (0, react_2.render)(<div>
          <LogViewer_1.LogViewer />
          <LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>
        </div>);
            // Change time range in LogViewer
            react_2.fireEvent.change(react_2.screen.getByRole('combobox', { name: /time range/i }), {
                target: { value: '24h' }
            });
            // Verify LogTrendChart updates its time range
            const chart = react_2.screen.getByTestId('line-chart');
            const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
            // Chart should show data points spanning 24 hours
            const timestamps = chartData.data.labels.map((l) => new Date(l).getTime());
            const timeSpan = Math.max(...timestamps) - Math.min(...timestamps);
            expect(timeSpan).toBeCloseTo(24 * 60 * 60 * 1000, -3); // Within 1 second tolerance
        });
        it('maintains consistent state during export', async () => {
            (0, react_2.render)(<div>
          <LogViewer_1.LogViewer />
          <LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>
        </div>);
            // Apply filters
            react_2.fireEvent.change(react_2.screen.getByRole('combobox', { name: /level/i }), {
                target: { value: logging_1.LogLevel.ERROR }
            });
            // Get chart state before export
            const chartBeforeExport = react_2.screen.getByTestId('line-chart');
            const chartDataBeforeExport = JSON.parse(chartBeforeExport.getAttribute('data-chart') || '{}');
            // Trigger export
            react_2.fireEvent.click(react_2.screen.getByText('JSON'));
            // Verify chart state remains unchanged
            const chartAfterExport = react_2.screen.getByTestId('line-chart');
            const chartDataAfterExport = JSON.parse(chartAfterExport.getAttribute('data-chart') || '{}');
            expect(chartDataAfterExport).toEqual(chartDataBeforeExport);
        });
        it('handles search filter impact on trend visualization', () => {
            (0, react_2.render)(<div>
          <LogViewer_1.LogViewer />
          <LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>
        </div>);
            // Get initial chart state
            const initialChart = react_2.screen.getByTestId('line-chart');
            const initialChartData = JSON.parse(initialChart.getAttribute('data-chart') || '{}');
            // Apply search filter
            react_2.fireEvent.change(react_2.screen.getByPlaceholderText('Search logs...'), {
                target: { value: 'error' }
            });
            // Verify chart updates to reflect filtered logs
            const updatedChart = react_2.screen.getByTestId('line-chart');
            const updatedChartData = JSON.parse(updatedChart.getAttribute('data-chart') || '{}');
            expect(updatedChartData).not.toEqual(initialChartData);
            // Only error-related data should be present
            const errorDataset = updatedChartData.data.datasets.find((d) => d.label === 'ERROR');
            expect(errorDataset.data.some((v) => v > 0)).toBe(true);
        });
        it('updates statistics panel based on filtered data', () => {
            (0, react_2.render)(<div>
          <LogViewer_1.LogViewer />
          <LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>
        </div>);
            // Initial error rate
            const initialErrorRate = react_2.screen.getByText(/\d+\.\d+%/);
            const initialRate = parseFloat(initialErrorRate.textContent);
            // Filter to only errors
            react_2.fireEvent.change(react_2.screen.getByRole('combobox', { name: /level/i }), {
                target: { value: logging_1.LogLevel.ERROR }
            });
            // Error rate should now be 100%
            const updatedErrorRate = react_2.screen.getByText('100.0%');
            expect(updatedErrorRate).toBeInTheDocument();
            expect(parseFloat(updatedErrorRate.textContent)).toBeGreaterThan(initialRate);
        });
    });
    describe('Performance and Load Testing', () => {
        it('handles large datasets efficiently', async () => {
            // Generate large dataset
            const largeMockLogs = Array.from({ length: 10000 }, (_, i) => ({
                level: i % 4 === 0 ? logging_1.LogLevel.ERROR :
                    i % 4 === 1 ? logging_1.LogLevel.WARN :
                        i % 4 === 2 ? logging_1.LogLevel.INFO : logging_1.LogLevel.DEBUG,
                message: `Test message ${i}`,
                timestamp: Date.now() - (i * 1000),
                context: { data: `Test data ${i}` },
                userId: `user${i}`
            }));
            logging_1.logging.getLogs.mockReturnValue(largeMockLogs);
            const startTime = performance.now();
            (0, react_2.render)(<div>
          <LogViewer_1.LogViewer />
          <LogTrendChart_1.LogTrendChart logs={largeMockLogs} timeRange="1h"/>
        </div>);
            const renderTime = performance.now() - startTime;
            expect(renderTime).toBeLessThan(1000); // Should render in less than 1 second
            // Test filtering performance
            const filterStartTime = performance.now();
            react_2.fireEvent.change(react_2.screen.getByRole('combobox', { name: /level/i }), {
                target: { value: logging_1.LogLevel.ERROR }
            });
            const filterTime = performance.now() - filterStartTime;
            expect(filterTime).toBeLessThan(500); // Filtering should be fast
        });
        it('maintains smooth updates during rapid filter changes', () => {
            const rapidFilterChanges = async () => {
                for (let i = 0; i < 10; i++) {
                    react_2.fireEvent.change(react_2.screen.getByRole('combobox', { name: /level/i }), {
                        target: { value: Object.values(logging_1.LogLevel)[i % 4] }
                    });
                    await new Promise(resolve => setTimeout(resolve, 100));
                }
            };
            (0, react_2.render)(<div>
          <LogViewer_1.LogViewer />
          <LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>
        </div>);
            expect(rapidFilterChanges()).resolves.not.toThrow();
        });
    });
    describe('Error Handling and Edge Cases', () => {
        it('handles invalid log data gracefully', () => {
            const invalidLogs = [
                {
                    level: 'INVALID_LEVEL',
                    message: 'Invalid log',
                    timestamp: 'invalid-date',
                    context: null
                }
            ];
            logging_1.logging.getLogs.mockReturnValue(invalidLogs);
            expect(() => {
                (0, react_2.render)(<div>
            <LogViewer_1.LogViewer />
            <LogTrendChart_1.LogTrendChart logs={invalidLogs} timeRange="1h"/>
          </div>);
            }).not.toThrow();
        });
        it('recovers from chart rendering errors', () => {
            const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
            // Force chart rendering error
            vi.spyOn(JSON, 'stringify').mockImplementationOnce(() => {
                throw new Error('Chart rendering error');
            });
            (0, react_2.render)(<div>
          <LogViewer_1.LogViewer />
          <LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>
        </div>);
            expect(consoleSpy).toHaveBeenCalled();
            consoleSpy.mockRestore();
        });
    });
    describe('State Management and Data Flow', () => {
        it('maintains filter state across component updates', () => {
            const { rerender } = (0, react_2.render)(<div>
          <LogViewer_1.LogViewer />
          <LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>
        </div>);
            // Set initial filters
            react_2.fireEvent.change(react_2.screen.getByRole('combobox', { name: /level/i }), {
                target: { value: logging_1.LogLevel.ERROR }
            });
            react_2.fireEvent.change(react_2.screen.getByPlaceholderText('Search logs...'), {
                target: { value: 'test' }
            });
            // Update props
            rerender(<div>
          <LogViewer_1.LogViewer />
          <LogTrendChart_1.LogTrendChart logs={[...mockLogs]} timeRange="1h"/>
        </div>);
            // Verify filters are maintained
            expect(react_2.screen.getByRole('combobox', { name: /level/i })).toHaveValue(logging_1.LogLevel.ERROR);
            expect(react_2.screen.getByPlaceholderText('Search logs...')).toHaveValue('test');
        });
        it('synchronizes multiple instances of trend charts', () => {
            (0, react_2.render)(<div>
          <LogViewer_1.LogViewer />
          <LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="1h"/>
          <LogTrendChart_1.LogTrendChart logs={mockLogs} timeRange="24h"/>
        </div>);
            const charts = react_2.screen.getAllByTestId('line-chart');
            expect(charts).toHaveLength(2);
            // Apply filter
            react_2.fireEvent.change(react_2.screen.getByRole('combobox', { name: /level/i }), {
                target: { value: logging_1.LogLevel.ERROR }
            });
            // Both charts should update
            const chartData1 = JSON.parse(charts[0].getAttribute('data-chart') || '{}');
            const chartData2 = JSON.parse(charts[1].getAttribute('data-chart') || '{}');
            expect(chartData1.data.datasets).toEqual(chartData2.data.datasets);
        });
    });
});
