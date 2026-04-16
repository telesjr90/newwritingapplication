import React from 'react';
import {
  Snackbar as MuiSnackbar,
  SnackbarProps as MuiSnackbarProps,
  Alert,
  AlertProps,
  Button,
  IconButton,
  styled,
  Typography,
  Box,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useMonitoring } from '@/components/design-system/providers/MonitoringProvider';

export type SnackbarVariant = 'success' | 'error' | 'warning' | 'info';

export interface SnackbarAction {
  label: string;
  onClick: () => void;
  color?: 'inherit' | 'primary' | 'secondary';
}

export interface SnackbarProps extends Omit<MuiSnackbarProps, 'action'> {
  variant?: SnackbarVariant;
  title?: string;
  message: string;
  action?: SnackbarAction;
  showCloseButton?: boolean;
  autoHideDuration?: number;
  elevation?: number;
  trackingId?: string;
}

const StyledSnackbar = styled(MuiSnackbar)(({ theme }) => ({
  '& .MuiAlert-root': {
    width: '100%',
    boxSizing: 'border-box',
    alignItems: 'flex-start',
  },
  '& .MuiAlert-message': {
    padding: theme.spacing(1, 0),
    flex: 1,
  },
  '& .MuiAlert-action': {
    paddingTop: 0,
    alignItems: 'flex-start',
  },
}));

const AlertContent = styled(Box)(({ theme }) => ({
  '& .alert-title': {
    fontWeight: 600,
    marginBottom: theme.spacing(0.5),
  },
  '& .alert-message': {
    color: 'inherit',
  },
}));

export const Snackbar: React.FC<SnackbarProps> = ({
  variant = 'info',
  title,
  message,
  action,
  showCloseButton = true,
  autoHideDuration = 6000,
  elevation = 6,
  trackingId,
  anchorOrigin = { vertical: 'bottom', horizontal: 'left' },
  ...props
}) => {
  const { trackEvent } = useMonitoring();
  const [open, setOpen] = React.useState(true);

  const handleClose = React.useCallback(
    (event?: React.SyntheticEvent | Event, reason?: string) => {
      if (reason === 'clickaway') {
        return;
      }

      setOpen(false);
      props.onClose?.(event as any, reason as any);

      if (trackingId) {
        trackEvent('snackbar_close', {
          snackbarId: trackingId,
          reason,
        });
      }
    },
    [props.onClose, trackEvent, trackingId]
  );

  const handleActionClick = React.useCallback(
    (actionHandler: () => void) => {
      actionHandler();
      if (trackingId) {
        trackEvent('snackbar_action_click', {
          snackbarId: trackingId,
          action: action?.label,
        });
      }
    },
    [action?.label, trackEvent, trackingId]
  );

  React.useEffect(() => {
    if (open && trackingId) {
      trackEvent('snackbar_open', {
        snackbarId: trackingId,
        variant,
        message,
      });
    }
  }, [open, trackingId, trackEvent, variant, message]);

  const alertAction = React.useMemo(
    () => (
      <>
        {action && (
          <Button
            color={action.color || 'inherit'}
            size="small"
            onClick={() => handleActionClick(action.onClick)}
          >
            {action.label}
          </Button>
        )}
        {showCloseButton && (
          <IconButton
            size="small"
            aria-label="close"
            color="inherit"
            onClick={handleClose}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        )}
      </>
    ),
    [action, showCloseButton, handleClose, handleActionClick]
  );

  return (
    <StyledSnackbar
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={handleClose}
      anchorOrigin={anchorOrigin}
      {...props}
    >
      <Alert
        variant="filled"
        severity={variant}
        elevation={elevation}
        action={alertAction}
      >
        <AlertContent>
          {title && (
            <Typography variant="subtitle2" className="alert-title">
              {title}
            </Typography>
          )}
          <Typography variant="body2" className="alert-message">
            {message}
          </Typography>
        </AlertContent>
      </Alert>
    </StyledSnackbar>
  );
};

// Snackbar Manager for handling multiple snackbars
export interface SnackbarConfig extends Omit<SnackbarProps, 'open'> {
  id: string;
}

interface SnackbarManagerProps {
  maxSnackbars?: number;
}

export const SnackbarManager: React.FC<SnackbarManagerProps> = ({
  maxSnackbars = 3,
}) => {
  const [snackbars, setSnackbars] = React.useState<SnackbarConfig[]>([]);

  const addSnackbar = React.useCallback(
    (config: Omit<SnackbarConfig, 'id'>) => {
      const id = Math.random().toString(36).substr(2, 9);
      setSnackbars((prev) => {
        const next = [...prev, { ...config, id }];
        return next.slice(-maxSnackbars);
      });
      return id;
    },
    [maxSnackbars]
  );

  const removeSnackbar = React.useCallback((id: string) => {
    setSnackbars((prev) => prev.filter((snackbar) => snackbar.id !== id));
  }, []);

  return (
    <>
      {snackbars.map((snackbar, index) => (
        <Snackbar
          key={snackbar.id}
          {...snackbar}
          style={{
            marginBottom: `${index * 16}px`,
          }}
          onClose={(event, reason) => {
            snackbar.onClose?.(event, reason);
            removeSnackbar(snackbar.id);
          }}
        />
      ))}
    </>
  );
}; 
