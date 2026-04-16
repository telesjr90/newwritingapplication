import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { ErrorBoundary } from '../../../components/common/ErrorBoundary';
import { errorTracking } from '../../../services/errorTracking';

// Mock error tracking service
vi.mock('../../../services/errorTracking', () => ({
  errorTracking: {
    trackError: vi.fn()
  }
}));

// Component that throws an error
const ThrowError = ({ message }: { message: string }) => {
  throw new Error(message);
};

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders children when no error occurs', () => {
    render(
      <ErrorBoundary>
        <div>Test Content</div>
      </ErrorBoundary>
    );

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('renders default error UI when error occurs', () => {
    const errorMessage = 'Test Error';
    
    render(
      <ErrorBoundary>
        <ThrowError message={errorMessage} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    if (process.env.NODE_ENV === 'development') {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    }
  });

  it('renders custom fallback when provided', () => {
    const fallback = <div>Custom Error UI</div>;
    
    render(
      <ErrorBoundary fallback={fallback}>
        <ThrowError message="Test Error" />
      </ErrorBoundary>
    );

    expect(screen.getByText('Custom Error UI')).toBeInTheDocument();
  });

  it('calls onError prop when error occurs', () => {
    const onError = vi.fn();
    const errorMessage = 'Test Error';
    
    render(
      <ErrorBoundary onError={onError}>
        <ThrowError message={errorMessage} />
      </ErrorBoundary>
    );

    expect(onError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({
        componentStack: expect.any(String)
      })
    );
  });

  it('tracks error with error tracking service', () => {
    const errorMessage = 'Test Error';
    
    render(
      <ErrorBoundary>
        <ThrowError message={errorMessage} />
      </ErrorBoundary>
    );

    expect(errorTracking.trackError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({
        component: 'ErrorBoundary',
        metadata: expect.objectContaining({
          componentStack: expect.any(String)
        })
      })
    );
  });
}); 