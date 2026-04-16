import React from 'react';
import {
  LinearProgress,
  CircularProgress,
  Box,
  Typography,
  styled,
  keyframes,
  useTheme,
} from '@mui/material';
import { useMonitoring } from '@/components/design-system/providers/MonitoringProvider';

export type ProgressVariant = 'linear' | 'circular' | 'steps' | 'countdown';
export type ProgressSize = 'small' | 'medium' | 'large';
export type ProgressStatus = 'default' | 'success' | 'warning' | 'error' | 'info';

export interface ProgressProps {
  variant?: ProgressVariant;
  size?: ProgressSize;
  status?: ProgressStatus;
  value?: number;
  total?: number;
  showValue?: boolean;
  valueFormat?: 'percentage' | 'fraction' | 'custom';
  customFormat?: (value: number, total: number) => string;
  thickness?: number;
  animation?: 'smooth' | 'steps' | 'pulse';
  steps?: number;
  label?: string;
  trackingId?: string;
}

const pulse = keyframes`
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
`;

const getStatusColor = (status: ProgressStatus, theme: any) => {
  switch (status) {
    case 'success':
      return theme.palette.success.main;
    case 'warning':
      return theme.palette.warning.main;
    case 'error':
      return theme.palette.error.main;
    case 'info':
      return theme.palette.info.main;
    default:
      return theme.palette.primary.main;
  }
};

const StyledLinearProgress = styled(LinearProgress, {
  shouldForwardProp: (prop) =>
    !['status', 'animation', 'progressSize'].includes(prop as string),
})<{
  status?: ProgressStatus;
  animation?: 'smooth' | 'steps' | 'pulse';
  progressSize?: ProgressSize;
}>(({ theme, status = 'default', animation = 'smooth', progressSize = 'medium' }) => {
  const statusColor = getStatusColor(status, theme);

  const sizeStyles = {
    small: {
      height: 4,
    },
    medium: {
      height: 8,
    },
    large: {
      height: 12,
    },
  };

  const animationStyles = {
    smooth: {
      '& .MuiLinearProgress-bar': {
        transition: theme.transitions.create('transform', {
          duration: '0.4s',
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        }),
      },
    },
    steps: {
      '& .MuiLinearProgress-bar': {
        transition: theme.transitions.create('transform', {
          duration: '0.2s',
          easing: 'steps(4, end)',
        }),
      },
    },
    pulse: {
      animation: `${pulse} 2s ease-in-out infinite`,
    },
  };

  return {
    backgroundColor: theme.palette.action.hover,
    borderRadius: theme.shape.borderRadius,
    ...sizeStyles[progressSize],
    ...animationStyles[animation],
    '& .MuiLinearProgress-bar': {
      backgroundColor: statusColor,
    },
  };
});

const StyledCircularProgress = styled(CircularProgress, {
  shouldForwardProp: (prop) =>
    !['status', 'animation', 'progressSize'].includes(prop as string),
})<{
  status?: ProgressStatus;
  animation?: 'smooth' | 'steps' | 'pulse';
  progressSize?: ProgressSize;
}>(({ theme, status = 'default', animation = 'smooth', progressSize = 'medium' }) => {
  const statusColor = getStatusColor(status, theme);

  const sizeStyles = {
    small: {
      width: '24px !important',
      height: '24px !important',
    },
    medium: {
      width: '40px !important',
      height: '40px !important',
    },
    large: {
      width: '56px !important',
      height: '56px !important',
    },
  };

  const animationStyles = {
    smooth: {
      transition: theme.transitions.create(['transform', 'stroke-dashoffset'], {
        duration: '0.4s',
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      }),
    },
    steps: {
      transition: theme.transitions.create(['transform', 'stroke-dashoffset'], {
        duration: '0.2s',
        easing: 'steps(4, end)',
      }),
    },
    pulse: {
      animation: `${pulse} 2s ease-in-out infinite`,
    },
  };

  return {
    color: statusColor,
    ...sizeStyles[progressSize],
    ...animationStyles[animation],
  };
});

const StyledStepsProgress = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.5),
}));

const StyledStep = styled(Box, {
  shouldForwardProp: (prop) =>
    !['active', 'completed', 'status'].includes(prop as string),
})<{
  active?: boolean;
  completed?: boolean;
  status?: ProgressStatus;
}>(({ theme, active, completed, status = 'default' }) => {
  const statusColor = getStatusColor(status, theme);

  return {
    width: theme.spacing(3),
    height: theme.spacing(1),
    borderRadius: theme.shape.borderRadius,
    backgroundColor: completed
      ? statusColor
      : active
      ? theme.palette.action.selected
      : theme.palette.action.hover,
    transition: theme.transitions.create('background-color'),
  };
});

export const Progress: React.FC<ProgressProps> = ({
  variant = 'linear',
  size = 'medium',
  status = 'default',
  value = 0,
  total = 100,
  showValue = false,
  valueFormat = 'percentage',
  customFormat,
  thickness = 4,
  animation = 'smooth',
  steps = 5,
  label,
  trackingId,
}) => {
  const theme = useTheme();
  const { trackEvent } = useMonitoring();

  React.useEffect(() => {
    if (trackingId) {
      trackEvent('progress_render', {
        progressId: trackingId,
        variant,
        status,
        value,
        total,
      });
    }
  }, [trackingId, trackEvent, variant, status, value, total]);

  const normalizedValue = (value / total) * 100;

  const formatValue = () => {
    switch (valueFormat) {
      case 'percentage':
        return `${Math.round(normalizedValue)}%`;
      case 'fraction':
        return `${value}/${total}`;
      case 'custom':
        return customFormat?.(value, total) ?? `${value}/${total}`;
      default:
        return `${Math.round(normalizedValue)}%`;
    }
  };

  const renderProgress = () => {
    switch (variant) {
      case 'circular':
        return (
          <Box position="relative" display="inline-flex">
            <StyledCircularProgress
              variant="determinate"
              value={normalizedValue}
              status={status}
              animation={animation}
              progressSize={size}
              thickness={thickness}
            />
            {showValue && (
              <Box
                position="absolute"
                top={0}
                left={0}
                bottom={0}
                right={0}
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <Typography
                  variant="caption"
                  component="div"
                  color="text.secondary"
                >
                  {formatValue()}
                </Typography>
              </Box>
            )}
          </Box>
        );

      case 'steps':
        return (
          <StyledStepsProgress>
            {Array.from({ length: steps }).map((_, index) => {
              const stepValue = (total / steps) * (index + 1);
              return (
                <StyledStep
                  key={index}
                  active={value > stepValue - total / steps}
                  completed={value >= stepValue}
                  status={status}
                />
              );
            })}
          </StyledStepsProgress>
        );

      case 'countdown':
        return (
          <Box position="relative">
            <StyledCircularProgress
              variant="determinate"
              value={normalizedValue}
              status={status}
              animation={animation}
              progressSize={size}
              thickness={thickness}
            />
            <Typography
              variant="h6"
              component="div"
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              {value}
            </Typography>
          </Box>
        );

      default:
        return (
          <Box width="100%">
            <StyledLinearProgress
              variant="determinate"
              value={normalizedValue}
              status={status}
              animation={animation}
              progressSize={size}
            />
            {showValue && (
              <Box
                display="flex"
                justifyContent="flex-end"
                mt={0.5}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {formatValue()}
                </Typography>
              </Box>
            )}
          </Box>
        );
    }
  };

  return (
    <Box>
      {label && (
        <Typography
          variant="body2"
          color="text.secondary"
          gutterBottom
        >
          {label}
        </Typography>
      )}
      {renderProgress()}
    </Box>
  );
}; 
