import React, { Component, ErrorInfo } from 'react';
import { ErrorDisplay } from '@/components/error/ErrorDisplay';
import { FeedbackForm } from '@/components/error/FeedbackForm';
import { monitoring } from '@/components/error/services/monitoring';
import { AnalysisError } from '@/components/error/types/errors';

interface Props {
  children: React.ReactNode;
  onReset?: () => void;
}

interface State {
  error: Error | null;
  errorInfo: ErrorInfo | null;
  retryCount: number;
}

export class CognitiveAnalysisErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      error: null,
      errorInfo: null,
      retryCount: 0
    };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    
    monitoring.logError('cognitive_analysis_error', {
      error: error.message,
      componentStack: errorInfo.componentStack,
      retryCount: this.state.retryCount
    });
  }

  handleRetry = () => {
    this.setState(prevState => ({
      error: null,
      errorInfo: null,
      retryCount: prevState.retryCount + 1
    }));
    this.props.onReset?.();
  };

  handleFeedbackSubmit = (feedback: string) => {
    monitoring.logEvent('cognitive_analysis_feedback', {
      feedback,
      error: this.state.error?.message,
      retryCount: this.state.retryCount
    });
  };

  render() {
    if (this.state.error) {
      const isAnalysisError = this.state.error instanceof AnalysisError;
      const maxRetries = isAnalysisError ? 3 : 1;

      return (
        <div className="space-y-4">
          <ErrorDisplay 
            error={this.state.error}
            onRetry={this.state.retryCount < maxRetries ? this.handleRetry : undefined}
            retryCount={this.state.retryCount}
            maxRetries={maxRetries}
          />
          {this.state.retryCount >= maxRetries && (
            <FeedbackForm onSubmit={this.handleFeedbackSubmit} />
          )}
        </div>
      );
    }

    return this.props.children;
  }
} 
