import { fireEvent, render, screen } from '../core/test-utils';
import React from 'react';
;
import { LogViewer } from '../../../components/observability/LogViewer';
import { LogTrendChart } from '../../../components/observability/LogTrendChart';
import { logging, LogLevel } from '../../../services/logging';
import type { Mock } from 'jest';

// Mock dependencies
jest.mock('../../../services/logging');
jest.mock('react-chartjs-2', () => ({
  Line: ({ data, options }: { data: any; options: any }) => (
    <div data-testid="line-chart" data-chart={JSON.stringify({ data, options })} />
  )
}));

describe('LogViewer Integration', () => {
  const mockLogs = [
    {
      level: LogLevel.ERROR,
      message: 'Test error message',
      timestamp: Date.now(),
      context: { error: 'Test error' },
      userId: 'user1'
    },
    {
      level: LogLevel.INFO,
      message: 'Test info message',
      timestamp: Date.now() - 1000,
      context: { data: 'Test data' },
      userId: 'user2'
    },
    {
      level: LogLevel.WARN,
      message: 'Test warning message',
      timestamp: Date.now() - 2000,
      context: { warning: 'Test warning' },
      userId: 'user3'
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    (logging.getLogs as jest.Mock).mockReturnValue(mockLogs);
  });

  describe('LogViewer and LogTrendChart Integration', () => {
    it('updates trend chart when log filters change', () => {
      render(
        <div>
          <LogViewer />
          <LogTrendChart logs={mockLogs} timeRange="1h" />
        </div>
      );

      // Initial state
      const chart = screen.getByTestId('line-chart');
      const initialChartData = JSON.parse(chart.getAttribute('data-chart') || '{}');

      // Apply filter for ERROR logs
      fireEvent.change(screen.getByRole('combobox', { name: /level/i }), {
        target: { value: LogLevel.ERROR }
      });

      // Chart should update to show only ERROR logs
      const updatedChartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
      expect(updatedChartData).not.toEqual(initialChartData);

      // Verify ERROR dataset has data while others are zero
      const errorDataset = updatedChartData.data.datasets.find((d: any) => d.label === 'ERROR');
      const otherDatasets = updatedChartData.data.datasets.filter((d: any) => d.label !== 'ERROR');
      
      expect(errorDataset.data.some((v: number) => v > 0)).toBe(true);
      expect(otherDatasets.every((d: any) => d.data.every((v: number) => v === 0))).toBe(true);
    });

    it('synchronizes time range between components', () => {
      render(
        <div>
          <LogViewer />
          <LogTrendChart logs={mockLogs} timeRange="1h" />
        </div>
      );

      // Change time range in LogViewer
      fireEvent.change(screen.getByRole('combobox', { name: /time range/i }), {
        target: { value: '24h' }
      });

      // Verify LogTrendChart updates its time range
      const chart = screen.getByTestId('line-chart');
      const chartData = JSON.parse(chart.getAttribute('data-chart') || '{}');
      
      // Chart should show data points spanning 24 hours
      const timestamps = chartData.data.labels.map((l: string) => new Date(l).getTime());
      const timeSpan = Math.max(...timestamps) - Math.min(...timestamps);
      expect(timeSpan).toBeCloseTo(24 * 60 * 60 * 1000, -3); // Within 1 second tolerance
    });

    it('maintains consistent state during export', async () => {
      render(
        <div>
          <LogViewer />
          <LogTrendChart logs={mockLogs} timeRange="1h" />
        </div>
      );

      // Apply filters
      fireEvent.change(screen.getByRole('combobox', { name: /level/i }), {
        target: { value: LogLevel.ERROR }
      });

      // Get chart state before export
      const chartBeforeExport = screen.getByTestId('line-chart');
      const chartDataBeforeExport = JSON.parse(chartBeforeExport.getAttribute('data-chart') || '{}');

      // Trigger export
      fireEvent.click(screen.getByText('JSON'));

      // Verify chart state remains unchanged
      const chartAfterExport = screen.getByTestId('line-chart');
      const chartDataAfterExport = JSON.parse(chartAfterExport.getAttribute('data-chart') || '{}');
      expect(chartDataAfterExport).toEqual(chartDataBeforeExport);
    });

    it('handles search filter impact on trend visualization', () => {
      render(
        <div>
          <LogViewer />
          <LogTrendChart logs={mockLogs} timeRange="1h" />
        </div>
      );

      // Get initial chart state
      const initialChart = screen.getByTestId('line-chart');
      const initialChartData = JSON.parse(initialChart.getAttribute('data-chart') || '{}');

      // Apply search filter
      fireEvent.change(screen.getByPlaceholderText('Search logs...'), {
        target: { value: 'error' }
      });

      // Verify chart updates to reflect filtered logs
      const updatedChart = screen.getByTestId('line-chart');
      const updatedChartData = JSON.parse(updatedChart.getAttribute('data-chart') || '{}');
      expect(updatedChartData).not.toEqual(initialChartData);

      // Only error-related data should be present
      const errorDataset = updatedChartData.data.datasets.find((d: any) => d.label === 'ERROR');
      expect(errorDataset.data.some((v: number) => v > 0)).toBe(true);
    });

    it('updates statistics panel based on filtered data', () => {
      render(
        <div>
          <LogViewer />
          <LogTrendChart logs={mockLogs} timeRange="1h" />
        </div>
      );

      // Initial error rate
      const initialErrorRate = screen.getByText(/\d+\.\d+%/);
      const initialRate = parseFloat(initialErrorRate.textContent!);

      // Filter to only errors
      fireEvent.change(screen.getByRole('combobox', { name: /level/i }), {
        target: { value: LogLevel.ERROR }
      });

      // Error rate should now be 100%
      const updatedErrorRate = screen.getByText('100.0%');
      expect(updatedErrorRate).toBeInTheDocument();
      expect(parseFloat(updatedErrorRate.textContent!)).toBeGreaterThan(initialRate);
    });
  });

  describe('Performance and Load Testing', () => {
    it('handles large datasets efficiently', async () => {
      // Generate large dataset
      const largeMockLogs = Array.from({ length: 10000 }, (_, i) => ({
        level: i % 4 === 0 ? LogLevel.ERROR :
               i % 4 === 1 ? LogLevel.WARN :
               i % 4 === 2 ? LogLevel.INFO : LogLevel.DEBUG,
        message: `Test message ${i}`,
        timestamp: Date.now() - (i * 1000),
        context: { data: `Test data ${i}` },
        userId: `user${i}`
      }));

      (logging.getLogs as Mock).mockReturnValue(largeMockLogs);

      const startTime = performance.now();
      
      render(
        <div>
          <LogViewer />
          <LogTrendChart logs={largeMockLogs} timeRange="1h" />
        </div>
      );

      const renderTime = performance.now() - startTime;
      expect(renderTime).toBeLessThan(1000); // Should render in less than 1 second

      // Test filtering performance
      const filterStartTime = performance.now();
      fireEvent.change(screen.getByRole('combobox', { name: /level/i }), {
        target: { value: LogLevel.ERROR }
      });
      const filterTime = performance.now() - filterStartTime;
      expect(filterTime).toBeLessThan(500); // Filtering should be fast
    });

    it('maintains smooth updates during rapid filter changes', () => {
      const rapidFilterChanges = async () => {
        for (let i = 0; i < 10; i++) {
          fireEvent.change(screen.getByRole('combobox', { name: /level/i }), {
            target: { value: Object.values(LogLevel)[i % 4] }
          });
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      };

      render(
        <div>
          <LogViewer />
          <LogTrendChart logs={mockLogs} timeRange="1h" />
        </div>
      );

      expect(rapidFilterChanges()).resolves.not.toThrow();
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('handles invalid log data gracefully', () => {
      const invalidLogs = [
        {
          level: 'INVALID_LEVEL' as LogLevel,
          message: 'Invalid log',
          timestamp: 'invalid-date',
          context: null
        }
      ];

      (logging.getLogs as Mock).mockReturnValue(invalidLogs);

      expect(() => {
        render(
          <div>
            <LogViewer />
            <LogTrendChart logs={invalidLogs as any} timeRange="1h" />
          </div>
        );
      }).not.toThrow();
    });

    it('recovers from chart rendering errors', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      // Force chart rendering error
      jest.spyOn(JSON, 'stringify').mockImplementationOnce(() => {
        throw new Error('Chart rendering error');
      });

      render(
        <div>
          <LogViewer />
          <LogTrendChart logs={mockLogs} timeRange="1h" />
        </div>
      );

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('State Management and Data Flow', () => {
    it('maintains filter state across component updates', () => {
      const { rerender } = render(
        <div>
          <LogViewer />
          <LogTrendChart logs={mockLogs} timeRange="1h" />
        </div>
      );

      // Set initial filters
      fireEvent.change(screen.getByRole('combobox', { name: /level/i }), {
        target: { value: LogLevel.ERROR }
      });
      fireEvent.change(screen.getByPlaceholderText('Search logs...'), {
        target: { value: 'test' }
      });

      // Update props
      rerender(
        <div>
          <LogViewer />
          <LogTrendChart logs={[...mockLogs]} timeRange="1h" />
        </div>
      );

      // Verify filters are maintained
      expect(screen.getByRole('combobox', { name: /level/i })).toHaveValue(LogLevel.ERROR);
      expect(screen.getByPlaceholderText('Search logs...')).toHaveValue('test');
    });

    it('synchronizes multiple instances of trend charts', () => {
      render(
        <div>
          <LogViewer />
          <LogTrendChart logs={mockLogs} timeRange="1h" />
          <LogTrendChart logs={mockLogs} timeRange="24h" />
        </div>
      );

      const charts = screen.getAllByTestId('line-chart');
      expect(charts).toHaveLength(2);

      // Apply filter
      fireEvent.change(screen.getByRole('combobox', { name: /level/i }), {
        target: { value: LogLevel.ERROR }
      });

      // Both charts should update
      const chartData1 = JSON.parse(charts[0].getAttribute('data-chart') || '{}');
      const chartData2 = JSON.parse(charts[1].getAttribute('data-chart') || '{}');

      expect(chartData1.data.datasets).toEqual(chartData2.data.datasets);
    });
  });
}); 