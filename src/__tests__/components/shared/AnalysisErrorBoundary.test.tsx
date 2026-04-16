import { fireEvent, render, screen } from '../core/test-utils';
import { AnalysisErrorBoundary } from '@/features/analysis/components/shared/AnalysisErrorBoundary';
;
import { describe, expect, it, vi } from 'vitest';

// Test component that throws an error
const ErrorComponent = ({ shouldThrow = false }) => {
  if (shouldThrow) {
    throw new Error('Test error');
  }
  return <div>Normal content</div>;
};

describe('AnalysisErrorBoundary', () => {
  // Suppress console.error for error boundary tests
  const originalError = console.error;
  beforeAll(() => {
    console.error = vi.fn();
  });
  afterAll(() => {
    console.error = originalError;
  });

  it('should render children when there is no error', () => {
    render(
      <AnalysisErrorBoundary>
        <div>Test content</div>
      </AnalysisErrorBoundary>
    );

    expect(screen.getByText('Test content')).toBeInTheDocument();
  });

  it('should render error UI when an error occurs', () => {
    render(
      <AnalysisErrorBoundary>
        <ErrorComponent shouldThrow={true} />
      </AnalysisErrorBoundary>
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Analysis Error')).toBeInTheDocument();
    expect(screen.getByText('Test error')).toBeInTheDocument();
    expect(screen.getByText('Retry Analysis')).toBeInTheDocument();
  });

  it('should render custom fallback when provided', () => {
    const fallback = <div>Custom error message</div>;
    render(
      <AnalysisErrorBoundary fallback={fallback}>
        <ErrorComponent shouldThrow={true} />
      </AnalysisErrorBoundary>
    );

    expect(screen.getByText('Custom error message')).toBeInTheDocument();
  });

  it('should call onError when an error occurs', () => {
    const onError = vi.fn();
    render(
      <AnalysisErrorBoundary onError={onError}>
        <ErrorComponent shouldThrow={true} />
      </AnalysisErrorBoundary>
    );

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][0]).toBeInstanceOf(Error);
    expect(onError.mock.calls[0][0].message).toBe('Test error');
  });

  it('should reset error state when retry button is clicked', () => {
    const TestComponent = () => {
      const [shouldThrow, setShouldThrow] = vi.useState(true);

      return (
        <AnalysisErrorBoundary>
          <ErrorComponent shouldThrow={shouldThrow} />
          <button onClick={() => setShouldThrow(false)}>Reset</button>
        </AnalysisErrorBoundary>
      );
    };

    render(<TestComponent />);

    // Initially shows error
    expect(screen.getByRole('alert')).toBeInTheDocument();

    // Click retry button
    fireEvent.click(screen.getByText('Retry Analysis'));

    // Should show normal content
    expect(screen.getByText('Normal content')).toBeInTheDocument();
  });
});
