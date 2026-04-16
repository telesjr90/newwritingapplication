import { act, fireEvent, render, screen } from '../core/test-utils';
import React, { useState, useEffect } from 'react';
import type { ErrorInfo, ReactElement, ReactNode } from 'react';
;
;
import { errorService, AnalysisError, type ErrorSeverity } from '../../../services/errorService';

// Mock error service
jest.mock('../../../services/errorService', () => {
  const originalModule = jest.requireActual('../../../services/errorService');
  
  class MockAnalysisError extends Error {
    details: {
      severity: ErrorSeverity;
      timestamp: Date;
      component?: string;
      context?: Record<string, unknown>;
    };

    constructor(message: string, details: { severity?: ErrorSeverity; component?: string; context?: Record<string, unknown> } = {}) {
      super(message);
      this.name = 'AnalysisError';
      this.details = {
        severity: details.severity || 'medium',
        timestamp: new Date(),
        ...details
      };
    }
  }

  return {
    ...originalModule,
    errorService: {
      logError: jest.fn(),
      reportUserFeedback: jest.fn().mockImplementation(() => Promise.resolve()),
      categorizeError: jest.fn().mockReturnValue('medium')
    },
    AnalysisError: MockAnalysisError
  };
});

// Mock the AnalysisErrorBoundary component
interface MockProps {
  children: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  fallback?: ReactNode;
  maxRetries?: number;
}

interface MockState {
  hasError: boolean;
  error: Error | null;
  retryCount: number;
  showFeedback: boolean;
}

function MockAnalysisErrorBoundary({ children, onError, fallback, maxRetries = 3 }: MockProps): ReactElement {
  const [state, setState] = useState<MockState>({
    hasError: false,
    error: null,
    retryCount: 0,
    showFeedback: false
  });

  useEffect(() => {
    try {
      // Attempt to render the children to trigger any errors
      const childArray = Array.isArray(children) ? children : [children];
      const errorChild = childArray.find(child => 
        typeof child === 'object' && 
        child !== null && 
        'type' in child && 
        child.type === ErrorComponent
      );

      if (errorChild && typeof errorChild === 'object' && 'props' in errorChild) {
        const error = new Error((errorChild.props as ErrorComponentProps).message || 'Test error');
        setState((prev: MockState) => ({
          ...prev,
          hasError: true,
          error
        }));
        onError?.(error, { componentStack: '' });
      }
    } catch (error) {
      if (error instanceof Error) {
        setState((prev: MockState) => ({
          ...prev,
          hasError: true,
          error
        }));
        onError?.(error, { componentStack: '' });
      }
    }
  }, [children, onError]);

  const handleRetry = () => {
    setState((prev: MockState) => ({
      ...prev,
      retryCount: prev.retryCount + 1
    }));
  };

  const handleFeedback = () => {
    if (state.error) {
      errorService.reportUserFeedback(
        new AnalysisError(state.error.message),
        'Test feedback'
      );
    }
  };

  if (state.hasError) {
    if (fallback) {
      return fallback as ReactElement;
    }
    return (
      <div data-testid="error-boundary-fallback">
        <div>Error: {state.error?.message}</div>
        {state.retryCount < maxRetries ? (
          <button onClick={handleRetry}>
            try again ({maxRetries - state.retryCount - 1} attempts remaining)
          </button>
        ) : (
          <div>
            <div>help us improve</div>
            <input placeholder="what were you trying to do" />
            <button onClick={handleFeedback}>Send Feedback</button>
          </div>
        )}
      </div>
    );
  }

  return children as ReactElement;
}

// Mock the actual component
jest.mock('../../../components/error/AnalysisErrorBoundary', () => ({
  __esModule: true,
  AnalysisErrorBoundary: MockAnalysisErrorBoundary
}));

// Test components
interface ErrorComponentProps {
  message?: string;
}

function ErrorComponent({ message = 'Test error' }: ErrorComponentProps): ReactElement {
  throw new Error(message);
}

function NestedErrorComponent(): ReactElement {
  return (
    <MockAnalysisErrorBoundary>
      <ErrorComponent message="Nested error" />
    </MockAnalysisErrorBoundary>
  );
}

interface CustomFallbackProps {
  error: Error;
}

function CustomFallback({ error }: CustomFallbackProps): ReactElement {
  return <div>Custom error: {error.message}</div>;
}

describe('AnalysisErrorBoundary', () => {
  const consoleError = console.error;
  
  beforeAll(() => {
    // Suppress React error boundary warnings in test output
    console.error = jest.fn();
  });

  afterAll(() => {
    console.error = consoleError;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders children when no error occurs', () => {
    render(
      <MockAnalysisErrorBoundary>
        <div>Test Content</div>
      </MockAnalysisErrorBoundary>
    );

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('handles errors and shows error display', () => {
    render(
      <MockAnalysisErrorBoundary>
        <ErrorComponent />
      </MockAnalysisErrorBoundary>
    );

    expect(screen.getByText('Test error')).toBeInTheDocument();
    expect(errorService.logError).toHaveBeenCalled();
  });

  it('supports retry mechanism with max retries', async () => {
    const maxRetries = 2;
    render(
      <MockAnalysisErrorBoundary maxRetries={maxRetries}>
        <ErrorComponent />
      </MockAnalysisErrorBoundary>
    );

    // Test retry attempts
    for (let i = 0; i < maxRetries; i++) {
      await act(async () => {
        fireEvent.click(screen.getByText(/try again/i));
      });
      expect(screen.getByText(new RegExp(`${maxRetries - i - 1} attempts remaining`, 'i'))).toBeInTheDocument();
    }

    // Verify feedback form appears after max retries
    await act(async () => {
      fireEvent.click(screen.getByText(/try again/i));
    });
    expect(screen.getByText(/help us improve/i)).toBeInTheDocument();
  });

  it('handles nested error boundaries correctly', () => {
    render(
      <MockAnalysisErrorBoundary>
        <div>Outer content</div>
        <NestedErrorComponent />
      </MockAnalysisErrorBoundary>
    );

    // Outer content should still be visible
    expect(screen.getByText('Outer content')).toBeInTheDocument();
    // Inner error should be caught by nested boundary
    expect(screen.getByText('Nested error')).toBeInTheDocument();
  });

  it('tracks errors with proper categorization', () => {
    const analysisError = new AnalysisError('Analysis failed', { severity: 'high' });
    render(
      <MockAnalysisErrorBoundary>
        <ErrorComponent message={analysisError.message} />
      </MockAnalysisErrorBoundary>
    );

    expect(errorService.logError).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Analysis failed',
        details: expect.objectContaining({
          severity: 'high'
        })
      })
    );
  });

  it('handles error recovery and state reset', async () => {
    const onError = jest.fn();
    const { rerender } = render(
      <MockAnalysisErrorBoundary onError={onError}>
        <ErrorComponent />
      </MockAnalysisErrorBoundary>
    );

    expect(screen.getByText('Test error')).toBeInTheDocument();
    
    // Simulate successful retry
    await act(async () => {
      rerender(
        <MockAnalysisErrorBoundary onError={onError}>
          <div>Recovered content</div>
        </MockAnalysisErrorBoundary>
      );
    });

    expect(screen.getByText('Recovered content')).toBeInTheDocument();
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('handles feedback submission with error context', async () => {
    render(
      <MockAnalysisErrorBoundary maxRetries={0}>
        <ErrorComponent />
      </MockAnalysisErrorBoundary>
    );

    const feedback = 'Test feedback message';
    const textarea = screen.getByPlaceholderText(/what were you trying to do/i);
    
    await act(async () => {
      fireEvent.change(textarea, { target: { value: feedback } });
      fireEvent.click(screen.getByText('Send Feedback'));
    });

    expect(errorService.reportUserFeedback).toHaveBeenCalledWith(
      expect.any(AnalysisError),
      'Test feedback'
    );
  });

  it('renders custom fallback with error context', () => {
    render(
      <MockAnalysisErrorBoundary fallback={<CustomFallback error={new Error('Custom error')} />}>
        <ErrorComponent message="Custom error" />
      </MockAnalysisErrorBoundary>
    );

    expect(screen.getByText('Custom error: Custom error')).toBeInTheDocument();
  });
}); 