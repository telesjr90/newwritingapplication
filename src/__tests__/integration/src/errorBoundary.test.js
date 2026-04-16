import { fireEvent, render, screen, waitFor } from '../../src/__tests__/utils/test-utils';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
;
import { ErrorBoundary } from '../../components/ErrorBoundary';
import { ErrorContext } from '../../contexts/ErrorContext';

describe('Error Boundary Integration Tests', () => {
  const originalConsoleError = console.error;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    console.error = originalConsoleError;
  });

  it('should catch and display errors', async () => {
    const ThrowError = () => {
      throw new Error('Test error');
    };

    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    );

    await waitFor(() => {
      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
      expect(screen.getByText(/test error/i)).toBeInTheDocument();
    });
  });

  it('should handle error recovery', async () => {
    const mockReset = vi.fn();
    
    render(
      <ErrorContext.Provider value={{ reset: mockReset }}>
        <ErrorBoundary>
          <div>Content</div>
        </ErrorBoundary>
      </ErrorContext.Provider>
    );

    const resetButton = screen.getByRole('button', { name: /try again/i });
    fireEvent.click(resetButton);

    await waitFor(() => {
      expect(mockReset).toHaveBeenCalled();
    });
  });

  it('should log errors to error service', async () => {
    const mockLogError = vi.fn();
    
    const ThrowError = () => {
      throw new Error('Test error');
    };

    render(
      <ErrorContext.Provider value={{ logError: mockLogError }}>
        <ErrorBoundary>
          <ThrowError />
        </ErrorBoundary>
      </ErrorContext.Provider>
    );

    await waitFor(() => {
      expect(mockLogError).toHaveBeenCalledWith(expect.any(Error));
    });
  });
});
