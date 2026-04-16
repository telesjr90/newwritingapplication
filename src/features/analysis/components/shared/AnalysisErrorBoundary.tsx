import { Component, ErrorInfo, ReactNode } from 'react';
import styles from '@/features/analysis/components/shared/AnalysisErrorBoundary.module.css';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error boundary component for analysis features
 * Catches and handles errors in analysis components
 */
export class AnalysisErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log the error
    console.error('Analysis Error:', error);
    console.error('Error Info:', errorInfo);

    // Call onError callback if provided
    this.props.onError?.(error, errorInfo);
  }

  private handleRetry = (): void => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render(): ReactNode {
    const { hasError, error } = this.state;
    const { children, fallback } = this.props;

    if (hasError) {
      if (fallback) {
        return fallback;
      }

      return (
        <div className={styles.errorContainer} role="alert">
          <h3 className={styles.errorTitle}>Analysis Error</h3>
          <p className={styles.errorMessage}>
            {error?.message || 'An error occurred while analyzing the data.'}
          </p>
          <button
            className={styles.retryButton}
            onClick={this.handleRetry}
            type="button"
          >
            Retry Analysis
          </button>
        </div>
      );
    }

    return children;
  }
}
