import { Alert, Button, Card, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onReset?: () => void;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

const ErrorContainer = styled(Card)(({ theme }) => ({
  padding: theme.spacing(3),
  margin: theme.spacing(2),
  backgroundColor: theme.palette.error.light,
  color: theme.palette.error.contrastText,
}));

const ErrorDetails = styled('pre')(({ theme }) => ({
  marginTop: theme.spacing(2),
  padding: theme.spacing(2),
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  overflow: 'auto',
  maxHeight: '200px',
  fontSize: '0.875rem',
}));

export class AnalysisErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log error to monitoring service
    console.error('Analysis Error:', error, errorInfo);

    // Call error callback if provided
    this.props.onError?.(error, errorInfo);
  }

  private handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
    this.props.onReset?.();
  };

  public render() {
    const { hasError, error, errorInfo } = this.state;
    const { children, fallback } = this.props;

    if (hasError) {
      if (fallback) {
        return fallback;
      }

      return (
        <ErrorContainer>
          <Alert severity="error" sx={{ mb: 2 }}>
            <Typography variant="h6" component="div" gutterBottom>
              Analysis Error Occurred
            </Typography>
            <Typography variant="body1">
              {error?.message || 'An unexpected error occurred during analysis.'}
            </Typography>
          </Alert>

          <details>
            <summary>
              <Typography variant="button" component="span">
                Technical Details
              </Typography>
            </summary>
            <ErrorDetails>
              {error?.stack}
              {errorInfo?.componentStack}
            </ErrorDetails>
          </details>

          <Button variant="contained" color="primary" onClick={this.handleReset} sx={{ mt: 2 }}>
            Retry Analysis
          </Button>
        </ErrorContainer>
      );
    }

    return children;
  }
}
