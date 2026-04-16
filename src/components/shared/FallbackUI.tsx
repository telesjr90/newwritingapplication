import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { Box, Button, Paper, Typography } from '@mui/material';
import React from 'react';

export type FallbackType = 'error' | 'empty' | 'warning' | 'custom';

interface FallbackUIProps {
  type?: FallbackType;
  title?: string;
  message?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
  children?: React.ReactNode;
}

export const FallbackUI: React.FC<FallbackUIProps> = ({
  type = 'error',
  title,
  message,
  icon,
  action,
  className = '',
  children
}) => {
  const getDefaultContent = () => {
    switch (type) {
      case 'error':
        return {
          icon: <ErrorOutlineIcon sx={{ fontSize: 48, color: 'error.main' }} />,
          title: title || 'An error occurred',
          message: message || 'Something went wrong. Please try again.',
          action: action || {
            label: 'Retry',
            onClick: () => window.location.reload()
          }
        };
      case 'empty':
        return {
          icon: null,
          title: title || 'No data available',
          message: message || 'There is no data to display at this time.',
          action
        };
      case 'warning':
        return {
          icon: <WarningAmberIcon sx={{ fontSize: 48, color: 'warning.main' }} />,
          title: title || 'Warning',
          message: message || 'There might be some issues with the content.',
          action
        };
      case 'custom':
        return {
          icon,
          title,
          message,
          action
        };
      default:
        return {
          icon: <ErrorOutlineIcon sx={{ fontSize: 48, color: 'error.main' }} />,
          title: title || 'An error occurred',
          message: message || 'Something went wrong. Please try again.',
          action
        };
    }
  };

  const content = getDefaultContent();

  return (
    <Paper
      elevation={0}
      className={`flex flex-col items-center justify-center p-8 ${className}`}
      sx={{ minHeight: 200 }}
    >
      {children || (
        <>
          {content.icon && (
            <Box className="mb-4">
              {content.icon}
            </Box>
          )}
          {content.title && (
            <Typography variant="h6" component="h2" className="mb-2 text-center">
              {content.title}
            </Typography>
          )}
          {content.message && (
            <Typography color="text.secondary" className="mb-4 text-center">
              {content.message}
            </Typography>
          )}
          {content.action && (
            <Button
              variant="contained"
              color={type === 'error' ? 'error' : 'primary'}
              startIcon={type === 'error' ? <RefreshIcon /> : undefined}
              onClick={content.action.onClick}
            >
              {content.action.label}
            </Button>
          )}
        </>
      )}
    </Paper>
  );
};
