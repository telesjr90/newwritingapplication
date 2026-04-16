import { fireEvent, render, screen, waitFor } from '../core/test-utils';
import React from 'react';
;
import { LogViewer } from '../../../components/observability/LogViewer';
import { logging, LogLevel } from '../../../services/logging';

jest.mock('../../../services/logging');

// Mock URL.createObjectURL and URL.revokeObjectURL
const mockCreateObjectURL = jest.fn();
const mockRevokeObjectURL = jest.fn();
window.URL.createObjectURL = mockCreateObjectURL;
window.URL.revokeObjectURL = mockRevokeObjectURL;

describe('LogViewer', () => {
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
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    (logging.getLogs as jest.Mock).mockReturnValue(mockLogs);
  });

  it('renders logs with correct formatting', () => {
    render(<LogViewer />);

    expect(screen.getByText('Test error message')).toBeInTheDocument();
    expect(screen.getByText('Test info message')).toBeInTheDocument();
    expect(screen.getByText('ERROR')).toHaveClass('text-red-600');
    expect(screen.getByText('INFO')).toHaveClass('text-blue-600');
  });

  it('filters logs by level', () => {
    render(<LogViewer />);

    fireEvent.change(screen.getByRole('combobox', { name: /level/i }), {
      target: { value: LogLevel.ERROR }
    });

    expect(screen.getByText('Test error message')).toBeInTheDocument();
    expect(screen.queryByText('Test info message')).not.toBeInTheDocument();
  });

  it('filters logs by search term', () => {
    render(<LogViewer />);

    fireEvent.change(screen.getByPlaceholderText('Search logs...'), {
      target: { value: 'error' }
    });

    expect(screen.getByText('Test error message')).toBeInTheDocument();
    expect(screen.queryByText('Test info message')).not.toBeInTheDocument();
  });

  it('displays context information when available', () => {
    render(<LogViewer />);

    expect(screen.getByText(/"error": "Test error"/)).toBeInTheDocument();
    expect(screen.getByText(/"data": "Test data"/)).toBeInTheDocument();
  });

  it('shows no logs message when filters match nothing', () => {
    render(<LogViewer />);

    fireEvent.change(screen.getByPlaceholderText('Search logs...'), {
      target: { value: 'nonexistent' }
    });

    expect(screen.getByText('No logs found matching the current filters')).toBeInTheDocument();
  });

  describe('Statistics Panel', () => {
    it('displays correct log statistics', () => {
      render(<LogViewer />);

      expect(screen.getByText('Total Logs')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument(); // Total logs count
      expect(screen.getByText('50.0%')).toBeInTheDocument(); // Error rate
    });

    it('shows time range correctly', () => {
      render(<LogViewer />);

      const startTime = new Date(mockLogs[1].timestamp).toLocaleString();
      const endTime = new Date(mockLogs[0].timestamp).toLocaleString();
      
      expect(screen.getByText(new RegExp(startTime))).toBeInTheDocument();
      expect(screen.getByText(new RegExp(endTime))).toBeInTheDocument();
    });

    it('highlights error rate when above threshold', () => {
      render(<LogViewer />);

      const errorRate = screen.getByText('50.0%');
      expect(errorRate.parentElement).toHaveClass('text-red-600');
    });
  });

  describe('Export Functionality', () => {
    it('exports logs as JSON', async () => {
      render(<LogViewer />);

      const exportButton = screen.getByText('JSON');
      fireEvent.click(exportButton);

      expect(mockCreateObjectURL).toHaveBeenCalledWith(
        expect.any(Blob)
      );

      // Verify blob content
      const blob = mockCreateObjectURL.mock.calls[0][0];
      const reader = new FileReader();
      reader.readAsText(blob);
      
      await new Promise(resolve => {
        reader.onloadend = () => {
          const content = JSON.parse(reader.result as string);
          expect(content).toEqual(mockLogs);
          resolve(null);
        };
      });
    });

    it('exports logs as CSV', async () => {
      render(<LogViewer />);

      const exportButton = screen.getByText('CSV');
      fireEvent.click(exportButton);

      expect(mockCreateObjectURL).toHaveBeenCalledWith(
        expect.any(Blob)
      );

      // Verify blob content
      const blob = mockCreateObjectURL.mock.calls[0][0];
      const reader = new FileReader();
      reader.readAsText(blob);
      
      await new Promise(resolve => {
        reader.onloadend = () => {
          const content = reader.result as string;
          const lines = content.split('\n');
          expect(lines[0]).toBe('Timestamp,Level,Message,Context,User ID');
          expect(lines.length).toBe(3); // Header + 2 logs
          resolve(null);
        };
      });
    });

    it('cleans up object URLs after export', () => {
      render(<LogViewer />);

      fireEvent.click(screen.getByText('JSON'));
      expect(mockRevokeObjectURL).toHaveBeenCalled();
    });
  });

  describe('Filter Updates', () => {
    it('updates multiple filters simultaneously', () => {
      render(<LogViewer />);

      // Update level and search together
      fireEvent.change(screen.getByRole('combobox', { name: /level/i }), {
        target: { value: LogLevel.ERROR }
      });
      fireEvent.change(screen.getByPlaceholderText('Search logs...'), {
        target: { value: 'error' }
      });

      expect(screen.getByText('Test error message')).toBeInTheDocument();
      expect(screen.queryByText('Test info message')).not.toBeInTheDocument();
    });

    it('maintains filter state when updating individual filters', () => {
      render(<LogViewer />);

      // Set level filter
      fireEvent.change(screen.getByRole('combobox', { name: /level/i }), {
        target: { value: LogLevel.ERROR }
      });

      // Then set search filter
      fireEvent.change(screen.getByPlaceholderText('Search logs...'), {
        target: { value: 'error' }
      });

      // Level filter should still be active
      expect(screen.getByRole('combobox', { name: /level/i })).toHaveValue(LogLevel.ERROR);
    });
  });
}); 