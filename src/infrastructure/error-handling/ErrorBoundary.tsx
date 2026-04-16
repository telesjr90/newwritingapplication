import { Component, ErrorInfo, ReactNode } from 'react';
import { metrics } from '../observability/monitoring';

interface Props {
  children: ReactNode;
  fallback?: ReactNode | ((error: Error) => ReactNode);
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  resetKeys?: any[];
}

interface State {
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    metrics.recordMetric('error_boundary_caught', 1, {
      error: error.name,
      component: this.constructor.name,
    });

    this.setState({
      error,
      errorInfo,
    });

    this.props.onError?.(error, errorInfo);
  }

  componentDidUpdate(prevProps: Props): void {
    if (this.state.error && this.props.resetKeys) {
      if (
        !prevProps.resetKeys ||
        !this.areArraysEqual(prevProps.resetKeys, this.props.resetKeys)
      ) {
        this.reset();
      }
    }
  }

  private areArraysEqual(a: any[], b: any[]): boolean {
    return (
      a.length === b.length && a.every((value, index) => value === b[index])
    );
  }

  reset = (): void => {
    metrics.recordMetric('error_boundary_reset', 1, {
      component: this.constructor.name,
    });
    this.setState({
      error: null,
      errorInfo: null,
    });
  };

  render(): ReactNode {
    const { error } = this.state;
    const { children, fallback } = this.props;

    if (error) {
      if (typeof fallback === 'function') {
        return fallback(error);
      }
      return (
        fallback || (
          <div role="alert" className="error-boundary">
            <h2>Something went wrong</h2>
            <p>{error.message}</p>
            <button onClick={this.reset}>Try again</button>
          </div>
        )
      );
    }

    return children;
  }
}
