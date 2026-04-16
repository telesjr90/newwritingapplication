import {
  keyframes,
  Badge as MuiBadge,
  BadgeProps as MuiBadgeProps,
  styled
} from '@mui/material';
import React from 'react';
export type BadgeStatus = 'default' | 'success' | 'warning' | 'error' | 'info';
export type BadgeSize = 'small' | 'medium' | 'large';
export type BadgeVariant = 'standard' | 'dot' | 'pulse';

export interface BadgeProps extends Omit<MuiBadgeProps, 'variant'> {
  status?: BadgeStatus;
  size?: BadgeSize;
  variant?: BadgeVariant;
  overlap?: 'rectangular' | 'circular';
  animation?: 'none' | 'pulse' | 'bounce' | 'ripple';
}

const pulse = keyframes`
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
  }
`;

const bounce = keyframes`
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-3px);
  }
`;

const ripple = keyframes`
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(2);
    opacity: 0;
  }
`;

const getStatusColor = (status: BadgeStatus, theme: any) => {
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

const StyledBadge = styled(MuiBadge, {
  shouldForwardProp: (prop) =>
    !['status', 'animation', 'badgeSize'].includes(prop as string),
})<{
  status?: BadgeStatus;
  animation?: 'none' | 'pulse' | 'bounce' | 'ripple';
  badgeSize?: BadgeSize;
}>(({ theme, status = 'default', animation = 'none', badgeSize = 'medium' }) => {
  const statusColor = getStatusColor(status, theme);

  const sizeStyles = {
    small: {
      '& .MuiBadge-badge': {
        minWidth: 16,
        height: 16,
        padding: '0 4px',
        fontSize: '0.65rem',
      },
      '& .MuiBadge-dot': {
        width: 6,
        height: 6,
        minWidth: 6,
      },
    },
    medium: {
      '& .MuiBadge-badge': {
        minWidth: 20,
        height: 20,
        padding: '0 6px',
        fontSize: '0.75rem',
      },
      '& .MuiBadge-dot': {
        width: 8,
        height: 8,
        minWidth: 8,
      },
    },
    large: {
      '& .MuiBadge-badge': {
        minWidth: 24,
        height: 24,
        padding: '0 8px',
        fontSize: '0.85rem',
      },
      '& .MuiBadge-dot': {
        width: 10,
        height: 10,
        minWidth: 10,
      },
    },
  };

  const animationStyles = {
    none: {},
    pulse: {
      '& .MuiBadge-badge': {
        animation: `${pulse} 2s ease-in-out infinite`,
      },
    },
    bounce: {
      '& .MuiBadge-badge': {
        animation: `${bounce} 1s ease-in-out infinite`,
      },
    },
    ripple: {
      '& .MuiBadge-badge::after': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        borderRadius: '50%',
        backgroundColor: statusColor,
        animation: `${ripple} 1.5s ease-in-out infinite`,
      },
    },
  };

  const baseStyles = {
    backgroundColor: statusColor,
    color: theme.palette.getContrastText(statusColor),
    transition: theme.transitions.create(['transform', 'background-color']),
  };

  return {
    '& .MuiBadge-badge': {
      ...baseStyles,
      ...sizeStyles[badgeSize]['& .MuiBadge-badge'],
      ...(animationStyles[animation]['& .MuiBadge-badge'] || {}),
    },
    '& .MuiBadge-dot': {
      ...sizeStyles[badgeSize]['& .MuiBadge-dot'],
    },
    ...(animation === 'ripple' ? {
      '& .MuiBadge-badge::after': animationStyles.ripple['& .MuiBadge-badge::after']
    } : {})
  };
});

export const Badge: React.FC<BadgeProps> = ({
  status = 'default',
  size = 'medium',
  variant = 'standard',
  overlap = 'rectangular',
  animation = 'none',
  children,
  ...props
}) => {
  const isDot = variant === 'dot' || variant === 'pulse';

  return (
    <StyledBadge
      status={status}
      variant={isDot ? 'dot' : 'standard'}
      overlap={overlap}
      animation={animation}
      badgeSize={size}
      {...props}
    >
      {children}
    </StyledBadge>
  );
};

// Compound components for common use cases
export const StatusBadge: React.FC<Omit<BadgeProps, 'variant' | 'overlap'>> = (props) => (
  <Badge variant="dot" overlap="circular" {...props} />
);

export const NotificationBadge: React.FC<Omit<BadgeProps, 'variant' | 'animation'>> = (props) => (
  <Badge variant="standard" animation="bounce" {...props} />
);

export const PulseBadge: React.FC<Omit<BadgeProps, 'variant' | 'animation'>> = (props) => (
  <Badge variant="dot" animation="pulse" {...props} />
);

export const RippleBadge: React.FC<Omit<BadgeProps, 'variant' | 'animation'>> = (props) => (
  <Badge variant="dot" animation="ripple" {...props} />
);
