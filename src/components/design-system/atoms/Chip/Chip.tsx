import {
  alpha,
  CircularProgress,
  Chip as MuiChip,
  ChipProps as MuiChipProps,
  styled,
  Tooltip,
} from '@mui/material';
import React from 'react';

export type ChipStatus = 'default' | 'success' | 'warning' | 'error' | 'info';
export type ChipSize = 'small' | 'medium';

export interface ChipProps extends Omit<MuiChipProps, 'variant'> {
  status?: ChipStatus;
  loading?: boolean;
  tooltip?: React.ReactNode;
  active?: boolean;
}

const getStatusColor = (status: ChipStatus, theme: any) => {
  switch (status) {
    case 'success':
      return theme.palette.success;
    case 'warning':
      return theme.palette.warning;
    case 'error':
      return theme.palette.error;
    case 'info':
      return theme.palette.info;
    default:
      return theme.palette.primary;
  }
};

const StyledChip = styled(MuiChip, {
  shouldForwardProp: (prop) => !['status', 'active', 'loading'].includes(prop as string),
})<{
  status?: ChipStatus;
  active?: boolean;
  loading?: boolean;
}>(({ theme, status = 'default', active, loading }) => {
  const statusColor = getStatusColor(status, theme);

  return {
    height: 'auto',
    transition: theme.transitions.create([
      'background-color',
      'box-shadow',
      'border-color',
    ]),
    backgroundColor: active ? statusColor.main : alpha(statusColor.main, 0.1),
    color: active ? statusColor.contrastText : statusColor.main,
    '&:hover': {
      backgroundColor: active ? statusColor.dark : alpha(statusColor.main, 0.2),
    },
    '&:active': {
      backgroundColor: active ? statusColor.dark : alpha(statusColor.main, 0.3),
      boxShadow: 'none',
    },
    '& .MuiChip-label': {
      display: 'flex',
      alignItems: 'center',
      padding: theme.spacing(0.75, 1.5),
    },
    '& .MuiChip-icon': {
      marginLeft: theme.spacing(0.5),
    },
    '& .MuiChip-deleteIcon': {
      marginRight: theme.spacing(0.5),
      color: 'inherit',
      opacity: 0.7,
      '&:hover': {
        opacity: 1,
      },
    },
    ...(loading && {
      pointerEvents: 'none',
      '& .MuiChip-label': {
        paddingRight: theme.spacing(2.5),
      },
    }),
    '&.MuiChip-sizeSmall': {
      height: 24,
      fontSize: theme.typography.caption.fontSize,
      '& .MuiChip-label': {
        padding: theme.spacing(0.25, 1),
      },
    },
    '&.MuiChip-sizeMedium': {
      height: 32,
      fontSize: theme.typography.body2.fontSize,
      '& .MuiChip-label': {
        padding: theme.spacing(0.5, 1.5),
      },
    },
  };
});

const LoadingIndicator = styled(CircularProgress)(({ theme }) => ({
  position: 'absolute',
  right: theme.spacing(1),
  width: '16px !important',
  height: '16px !important',
}));

export const Chip = React.forwardRef<HTMLDivElement, ChipProps>(({
  status = 'default',
  loading = false,
  tooltip,
  active = false,
  onClick,
  onDelete,
  children,
  ...props
}, ref) => {
  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (loading) {return;}
      onClick?.(event);
    },
    [onClick, loading]
  );

  const handleDelete = React.useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (loading) {return;}
      onDelete?.(event);
    },
    [onDelete, loading]
  );

  const chipContent = (
    <StyledChip
      ref={ref}
      status={status}
      active={active}
      loading={loading}
      onClick={onClick ? handleClick : undefined}
      onDelete={onDelete ? handleDelete : undefined}
      {...props}
      label={
        <>
          {children}
          {loading && <LoadingIndicator size="small" color="inherit" />}
        </>
      }
    />
  );

  if (!tooltip) {
    return chipContent;
  }

  return (
    <Tooltip title={tooltip} arrow>
      <span style={{ display: 'inline-flex' }}>{chipContent}</span>
    </Tooltip>
  );
});
