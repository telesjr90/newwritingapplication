import { fireEvent, render, screen, waitFor } from '../core/test-utils';
import React from 'react';
;
import userEvent from '../core/test-utils';
import { LogViewer } from '../../../components/observability/LogViewer';

describe('LogViewer Specific Cases', () => {
  describe('Search Functionality', () => {
    test('handles regex special characters in search', () => {
      render(<LogViewer />);
      const searchInput = screen.getByPlaceholderText('Search logs...');
      
      fireEvent.change(searchInput, { target: { value: '[test].*+?' } });
      expect(screen.queryByText('Error in search pattern')).not.toBeInTheDocument();
    });

    test('debounces search input', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup();
      render(<LogViewer />);
      
      const searchInput = screen.getByPlaceholderText('Search logs...');
      await user.type(searchInput, 'test');
      
      expect(searchInput).toHaveValue('test');
      expect(screen.queryByText('Searching...')).toBeInTheDocument();
      
      jest.advanceTimersByTime(300);
      expect(screen.queryByText('Searching...')).not.toBeInTheDocument();
    });
  });

  describe('Filter Combinations', () => {
    test('combines multiple filters correctly', () => {
      render(<LogViewer />);
      
      // Set level filter
      fireEvent.change(screen.getByRole('combobox', { name: /level/i }), {
        target: { value: 'ERROR' }
      });

      // Set time range
      fireEvent.change(screen.getByRole('combobox', { name: /time range/i }), {
        target: { value: '24h' }
      });

      // Set search
      fireEvent.change(screen.getByPlaceholderText('Search logs...'), {
        target: { value: 'test' }
      });

      // Verify filters are combined with AND logic
      const filteredLogs = screen.getAllByRole('listitem');
      filteredLogs.forEach(log => {
        expect(log).toHaveTextContent(/ERROR/);
        expect(log).toHaveTextContent(/test/i);
        // Verify timestamp is within 24h
        const timestamp = new Date(log.getAttribute('data-timestamp') || '');
        expect(Date.now() - timestamp.getTime()).toBeLessThan(24 * 60 * 60 * 1000);
      });
    });
  });

  describe('Edge Cases', () => {
    test('handles logs with missing fields', () => {
      const incompleteLog = {
        message: 'Test message',
        // Missing level and timestamp
      };
      
      render(<LogViewer initialLogs={[incompleteLog]} />);
      expect(screen.getByText('Test message')).toBeInTheDocument();
      expect(screen.getByText('UNKNOWN')).toBeInTheDocument();
    });

    test('handles extremely long log messages', () => {
      const longMessage = 'a'.repeat(10000);
      render(<LogViewer initialLogs={[{ message: longMessage, level: 'INFO' }]} />);
      
      const logEntry = screen.getByRole('listitem');
      expect(logEntry).toHaveStyle({ overflow: 'hidden' });
      expect(logEntry.textContent?.length).toBeLessThan(longMessage.length);
    });
  });
}); 