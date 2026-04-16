import React from 'react';
import {
  Tooltip as MuiTooltip,
  TooltipProps as MuiTooltipProps,
  styled,
  Typography,
  Box,
  IconButton,
  Fade,
  useTheme,
  alpha,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useMonitoring } from '@/components/design-system/providers/MonitoringProvider';

export interface TooltipContent {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface TooltipProps extends Omit<MuiTooltipProps, 'title'> {
  content: TooltipContent | React.ReactNode;
  interactive?: boolean;
  showArrow?: boolean;
  showCloseButton?: boolean;
  maxWidth?: number | string;
  trackingId?: string;
}

const StyledTooltip = styled(({ className, ...props }: MuiTooltipProps) => (
  <MuiTooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  '& .MuiTooltip-tooltip': {
    backgroundColor: theme.palette.background.paper,
    color: theme.palette.text.primary,
    maxWidth: 300,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: theme.shape.borderRadius,
    boxShadow: theme.shadows[3],
    padding: theme.spacing(1.5),
  },
  '& .MuiTooltip-arrow': {
    color: theme.palette.background.paper,
    '&::before': {
      border: `1px solid ${theme.palette.divider}`,
      backgroundColor: theme.palette.background.paper,
      boxSizing: 'border-box',
    },
  },
}));

const TooltipContent = styled(Box)(({ theme }) => ({
  position: 'relative',
  '& .tooltip-header': {
    display: 'flex',
    alignItems: 'flex-start',
    marginBottom: theme.spacing(1),
  },
  '& .tooltip-icon': {
    marginRight: theme.spacing(1),
    color: theme.palette.primary.main,
  },
  '& .tooltip-close': {
    position: 'absolute',
    top: -theme.spacing(1),
    right: -theme.spacing(1),
    padding: 4,
    color: theme.palette.text.secondary,
    '&:hover': {
      backgroundColor: alpha(theme.palette.text.secondary, 0.1),
    },
  },
  '& .tooltip-title': {
    fontWeight: 600,
    flex: 1,
  },
  '& .tooltip-description': {
    color: theme.palette.text.secondary,
    marginBottom: theme.spacing(1),
  },
  '& .tooltip-action': {
    color: theme.palette.primary.main,
    cursor: 'pointer',
    '&:hover': {
      textDecoration: 'underline',
    },
  },
}));

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  interactive = false,
  showArrow = true,
  showCloseButton = false,
  maxWidth,
  trackingId,
  children,
  ...props
}) => {
  const theme = useTheme();
  const { trackEvent } = useMonitoring();
  const [open, setOpen] = React.useState(false);

  const handleOpen = () => {
    setOpen(true);
    if (trackingId) {
      trackEvent('tooltip_open', { tooltipId: trackingId });
    }
  };

  const handleClose = () => {
    setOpen(false);
    if (trackingId) {
      trackEvent('tooltip_close', { tooltipId: trackingId });
    }
  };

  const handleActionClick = (action: () => void) => {
    action();
    if (trackingId) {
      trackEvent('tooltip_action_click', { tooltipId: trackingId });
    }
    handleClose();
  };

  const tooltipContent = React.useMemo(() => {
    if (React.isValidElement(content)) {
      return content;
    }

    const {
      title,
      description,
      icon,
      action,
    } = content as TooltipContent;

    return (
      <TooltipContent>
        <div className="tooltip-header">
          {icon && <span className="tooltip-icon">{icon}</span>}
          <Typography variant="body2" className="tooltip-title">
            {title}
          </Typography>
          {showCloseButton && (
            <IconButton
              className="tooltip-close"
              size="small"
              onClick={handleClose}
              aria-label="close tooltip"
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          )}
        </div>
        {description && (
          <Typography variant="body2" className="tooltip-description">
            {description}
          </Typography>
        )}
        {action && (
          <Typography
            variant="body2"
            className="tooltip-action"
            onClick={() => handleActionClick(action.onClick)}
          >
            {action.label}
          </Typography>
        )}
      </TooltipContent>
    );
  }, [content, showCloseButton, handleClose]);

  return (
    <StyledTooltip
      open={open}
      onOpen={handleOpen}
      onClose={handleClose}
      TransitionComponent={Fade}
      arrow={showArrow}
      interactive={interactive}
      enterDelay={200}
      leaveDelay={200}
      title={tooltipContent}
      PopperProps={{
        sx: maxWidth ? {
          '& .MuiTooltip-tooltip': {
            maxWidth,
          },
        } : undefined,
      }}
      {...props}
    >
      {children}
    </StyledTooltip>
  );
}; 
