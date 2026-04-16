import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Box } from '@/design-system/Box';
import { Flex } from '@/design-system/Flex';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  resetKeys?: any[];
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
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

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && this.props.resetKeys) {
      if (!prevProps.resetKeys || prevProps.resetKeys.length !== this.props.resetKeys.length) {
        this.reset();
        return;
      }

      for (let i = 0; i < this.props.resetKeys.length; i++) {
        if (prevProps.resetKeys[i] !== this.props.resetKeys[i]) {
          this.reset();
          break;
        }
      }
    }
  }

  reset = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Flex
          direction="column"
          align="center"
          justify="center"
          p="xl"
          style={{ minHeight: '200px' }}
        >
          <Box
            as="h2"
            mb="md"
            style={{
              color: 'var(--color-error)',
              margin: 0,
              marginBottom: '1rem',
            }}
          >
            Something went wrong
          </Box>
          <Box
            mb="lg"
            style={{
              color: 'var(--color-text-secondary)',
              textAlign: 'center',
            }}
          >
            {this.state.error?.message || 'An unexpected error occurred'}
          </Box>
          <Box
            as="button"
            p="md"
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-white)',
              border: 'none',
              borderRadius: 'var(--border-radius-md)',
              cursor: 'pointer',
              fontSize: '1rem',
            }}
            onClick={this.reset}
          >
            Try again
          </Box>
        </Flex>
      );
    }

    return this.props.children;
  }
}

// Higher-order component for wrapping components with ErrorBoundary
export const withErrorBoundary = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, 'children'>
) => {
  return function WithErrorBoundaryWrapper(props: P) {
    return (
      <ErrorBoundary {...errorBoundaryProps}>
        <WrappedComponent {...props} />
      </ErrorBoundary>
    );
  };
}; 