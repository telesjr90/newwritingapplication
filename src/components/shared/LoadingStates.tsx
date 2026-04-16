import { Box, Paper, Skeleton } from '@mui/material';
import React from 'react';
import { LoadingSpinner } from '@/components/shared/common/LoadingSpinner';

export type LoadingStateType = 'spinner' | 'skeleton' | 'progress';

interface LoadingStatesProps {
  type?: LoadingStateType;
  height?: number | string;
  width?: number | string;
  variant?: 'text' | 'rectangular' | 'circular';
  count?: number;
  className?: string;
  message?: string;
}

export const LoadingStates: React.FC<LoadingStatesProps> = ({
  type = 'spinner',
  height = '100%',
  width = '100%',
  variant = 'rectangular',
  count = 1,
  className = '',
  message = 'Loading...'
}) => {
  const renderSkeletons = () => {
    return Array(count)
      .fill(0)
      .map((_, index) => (
        <Skeleton
          key={index}
          variant={variant}
          height={height}
          width={width}
          animation="wave"
          className="mb-2"
        />
      ));
  };

  const renderSpinner = () => (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      height={height}
      width={width}
      className={className}
    >
      <LoadingSpinner />
      {message && (
        <Box mt={2} textAlign="center" color="text.secondary">
          {message}
        </Box>
      )}
    </Box>
  );

  const renderProgress = () => (
    <Paper
      elevation={0}
      className={`flex flex-col items-center justify-center p-4 ${className}`}
      sx={{ height, width }}
    >
      <LoadingSpinner />
      {message && (
        <Box mt={2} textAlign="center" color="text.secondary">
          {message}
        </Box>
      )}
    </Paper>
  );

  switch (type) {
    case 'skeleton':
      return <>{renderSkeletons()}</>;
    case 'progress':
      return renderProgress();
    case 'spinner':
    default:
      return renderSpinner();
  }
};
