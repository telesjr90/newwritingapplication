import { Box, CircularProgress, Typography } from '@mui/material';
import React from 'react';
import { ErrorBoundary } from 'react-error-boundary';

interface ChartWrapperProps {
  children: React.ReactNode;
  isLoading?: boolean;
  error?: Error | null;
  isEmpty?: boolean;
  emptyMessage?: string;
  loadingMessage?: string;
  className?: string;
}

const ErrorFallback = ({ error }: { error: Error }) => (
  <Box
    display="flex"
    flexDirection="column"
    alignItems="center"
    justifyContent="center"
    p={3}
    gap={2}
  >
    <Typography color="error" variant="subtitle1">
      Error loading chart
    </Typography>
    <Typography color="textSecondary" variant="body2">
      {error.message}
    </Typography>
  </Box>
);

export const ChartWrapper: React.FC<ChartWrapperProps> = ({
  children,
  isLoading = false,
  error = null,
  isEmpty = false,
  emptyMessage = 'No data available',
  loadingMessage = 'Loading chart...',
  className = ''
}) => {
  const renderContent = () => {
    if (isLoading) {
      return (
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          p={3}
          gap={2}
        >
          <CircularProgress size={40} />
          <Typography color="textSecondary" variant="body2">
            {loadingMessage}
          </Typography>
        </Box>
      );
    }

    if (error) {
      return <ErrorFallback error={error} />;
    }

    if (isEmpty) {
      return (
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          p={3}
        >
          <Typography color="textSecondary" variant="body1">
            {emptyMessage}
          </Typography>
        </Box>
      );
    }

    return children;
  };

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <Box
        className={`chart-wrapper ${className}`}
        sx={{
          position: 'relative',
          width: '100%',
          height: '100%',
          minHeight: 200,
          bgcolor: 'background.paper',
          borderRadius: 1,
          boxShadow: 1,
          overflow: 'hidden'
        }}
      >
        {renderContent()}
      </Box>
    </ErrorBoundary>
  );
};
