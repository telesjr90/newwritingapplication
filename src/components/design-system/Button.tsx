import React from 'react';
import { Button as MuiButton, ButtonProps as MuiButtonProps, styled } from '@mui/material';
import { useMonitoring } from '@/components/design-system/providers/MonitoringProvider';

export interface ButtonProps extends Omit<MuiButtonProps, 'color'> {
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
  loading?: boolean;
  trackingId?: string;
}

const StyledButton = styled(MuiButton, {
  shouldForwardProp: (prop) => prop !== 'loading',
})<{ loading?: boolean }>(({ theme, loading }) => ({
  position: 'relative',
  minWidth: 100,
  '&.loading': {
    opacity: 0.7,
    pointerEvents: 'none',
  },
  '& .loading-indicator': {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
  },
}));

export const Button: React.FC<ButtonProps> = ({
  children,
  color = 'primary',
  loading = false,
  trackingId,
  onClick,
  ...props
}) => {
  const { trackEvent } = useMonitoring();

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      if (trackingId) {
        trackEvent('button_click', { buttonId: trackingId });
      }
      onClick?.(event);
    },
    [onClick, trackEvent, trackingId]
  );

  return (
    <StyledButton
      color={color}
      onClick={handleClick}
      className={loading ? 'loading' : ''}
      {...props}
    >
      {children}
      {loading && (
        <span className="loading-indicator">
          {/* Add loading spinner component here */}
        </span>
      )}
    </StyledButton>
  );
}; 
