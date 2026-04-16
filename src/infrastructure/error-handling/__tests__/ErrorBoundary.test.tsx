import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { metrics } from '../../observability/monitoring';
import { ErrorBoundary } from '../ErrorBoundary';

vi.mock('../../observability/monitoring');

const ThrowError = ({ message }: { message: string }) => {
  throw new Error(message);
};

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render children when no error occurs', () => {
    const { getByText } = render(
      <ErrorBoundary>
        <div>Test Content</div>
      </ErrorBoundary>
    );

    expect(getByText('Test Content')).toBeInTheDocument();
  });

  it('should render default fallback UI when error occurs', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ThrowError message="Test Error" />
      </ErrorBoundary>
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText('Test Error')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Try again' })
    ).toBeInTheDocument();

    spy.mockRestore();
  });

  it('should render custom fallback component when provided', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const CustomFallback = () => <div>Custom Error UI</div>;

    render(
      <ErrorBoundary fallback={<CustomFallback />}>
        <ThrowError message="Test Error" />
      </ErrorBoundary>
    );

    expect(screen.getByText('Custom Error UI')).toBeInTheDocument();
    spy.mockRestore();
  });

  it('should render custom fallback function when provided', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const customFallback = (error: Error) => (
      <div>Custom Error: {error.message}</div>
    );

    render(
      <ErrorBoundary fallback={customFallback}>
        <ThrowError message="Test Error" />
      </ErrorBoundary>
    );

    expect(screen.getByText('Custom Error: Test Error')).toBeInTheDocument();
    spy.mockRestore();
  });

  it('should call onError when error occurs', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onError = vi.fn();

    render(
      <ErrorBoundary onError={onError}>
        <ThrowError message="Test Error" />
      </ErrorBoundary>
    );

    expect(onError).toHaveBeenCalledWith(expect.any(Error), expect.any(Object));
    spy.mockRestore();
  });

  it('should record metric when error occurs', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ThrowError message="Test Error" />
      </ErrorBoundary>
    );

    expect(metrics.recordMetric).toHaveBeenCalledWith(
      'error_boundary_caught',
      1,
      expect.any(Object)
    );
    spy.mockRestore();
  });

  it('should reset error state when Try again is clicked', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;

    const TestComponent = () => {
      if (shouldThrow) {
        throw new Error('Test Error');
      }
      return <div>Test Content</div>;
    };

    render(
      <ErrorBoundary>
        <TestComponent />
      </ErrorBoundary>
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();

    shouldThrow = false;
    fireEvent.click(screen.getByText('Try again'));

    expect(metrics.recordMetric).toHaveBeenCalledWith(
      'error_boundary_reset',
      1,
      expect.any(Object)
    );
    spy.mockRestore();
  });

  it('should reset when resetKeys change', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { rerender } = render(
      <ErrorBoundary resetKeys={[1]}>
        <ThrowError message="Test Error" />
      </ErrorBoundary>
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();

    rerender(
      <ErrorBoundary resetKeys={[2]}>
        <div>Test Content</div>
      </ErrorBoundary>
    );

    expect(screen.getByText('Test Content')).toBeInTheDocument();
    spy.mockRestore();
  });
});
