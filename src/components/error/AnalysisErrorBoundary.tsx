import React, { Component, ErrorInfo } from 'react';
import { ErrorDisplay } from '@/components/error/ErrorDisplay';
import { errorService, AnalysisError } from '@/components/error/services/errorService';
import { FeedbackForm } from '@/components/error/FeedbackForm';

interface Props {
  children: React.ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  fallback?: React.ReactNode;
  maxRetries?: number;
}

interface State {
  hasError: boolean;
  error: Error | null;
  retryCount: number;
  showFeedback: boolean;
}

export class AnalysisErrorBoundary extends Component<Props, State> {
  static defaultProps = {
    maxRetries: 3
  };

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      retryCount: 0,
      showFeedback: false
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const analysisError = new AnalysisError(error.message, {
      severity: errorService.categorizeError(error),
      component: this.constructor.name,
      context: {
        errorInfo,
        componentStack: errorInfo.componentStack
      }
    });

    errorService.logError(analysisError);
    this.props.onError?.(analysisError, errorInfo);
  }

  handleRetry = () => {
    if (this.state.retryCount >= (this.props.maxRetries || 3)) {
      this.setState({ showFeedback: true });
      return;
    }

    this.setState(prev => ({
      hasError: false,
      error: null,
      retryCount: prev.retryCount + 1
    }));
  };

  handleFeedbackSubmit = async (feedback: string) => {
    if (this.state.error instanceof AnalysisError) {
      await errorService.reportUserFeedback(this.state.error, feedback);
    }
    this.setState({ showFeedback: false });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="p-4 bg-red-50 rounded-lg">
          <ErrorDisplay 
            error={this.state.error || new Error('Unknown error occurred')}
            onRetry={this.handleRetry}
            retryCount={this.state.retryCount}
            maxRetries={this.props.maxRetries}
          />
          {this.state.showFeedback && (
            <FeedbackForm onSubmit={this.handleFeedbackSubmit} />
          )}
        </div>
      );
    }

    return this.props.children;
  }
} 
