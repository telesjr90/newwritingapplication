import CloseIcon from '@mui/icons-material/Close';
import {
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Dialog as MuiDialog,
  DialogProps as MuiDialogProps,
  Slide,
  Typography,
  styled,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import React from 'react';
import { useMonitoring } from '@/components/design-system/molecules/TextField/useMonitoring';

export interface DialogProps extends Omit<MuiDialogProps, 'title'> {
  title?: React.ReactNode;
  actions?: React.ReactNode;
  showCloseButton?: boolean;
  contentPadding?: number | string;
  fullScreenBreakpoint?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  trackingId?: string;
}

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const StyledDialog = styled(MuiDialog, {
  shouldForwardProp: (prop) => !['contentPadding'].includes(prop as string),
})<{ contentPadding?: number | string }>(({ theme, contentPadding }) => ({
  '& .MuiDialog-paper': {
    margin: theme.spacing(2),
  },
  '& .MuiDialogTitle-root': {
    padding: theme.spacing(2),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  '& .MuiDialogContent-root': {
    padding: contentPadding ?? theme.spacing(2),
    '&:first-child': {
      paddingTop: contentPadding ?? theme.spacing(2),
    },
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1, 2),
  },
}));

export const Dialog: React.FC<DialogProps> = ({
  children,
  title,
  actions,
  showCloseButton = true,
  contentPadding,
  fullScreenBreakpoint = 'xs',
  trackingId,
  onClose,
  ...props
}) => {
  const { trackEvent } = useMonitoring();

  const handleClose = React.useCallback(
    (event: {}, reason: 'backdropClick' | 'escapeKeyDown') => {
      if (trackingId) {
        trackEvent('dialog_close', {
          dialogId: trackingId,
          reason,
        });
      }
      onClose?.(event, reason);
    },
    [onClose, trackEvent, trackingId]
  );

  const handleCloseButtonClick = React.useCallback(
    (event: React.MouseEvent) => {
      if (trackingId) {
        trackEvent('dialog_close', {
          dialogId: trackingId,
          reason: 'closeButton',
        });
      }
      onClose?.(event, 'backdropClick');
    },
    [onClose, trackEvent, trackingId]
  );

  React.useEffect(() => {
    if (props.open && trackingId) {
      trackEvent('dialog_open', { dialogId: trackingId });
    }
  }, [props.open, trackEvent, trackingId]);

  const fullScreenValue = React.useMemo(() => {
    if (props.fullScreen !== undefined) {return props.fullScreen;}
    return fullScreenBreakpoint === 'xs';
  }, [props.fullScreen, fullScreenBreakpoint]);

  return (
    <StyledDialog
      TransitionComponent={Transition}
      contentPadding={contentPadding}
      fullScreen={fullScreenValue}
      onClose={handleClose}
      {...props}
    >
      {(title || showCloseButton) && (
        <DialogTitle>
          {typeof title === 'string' ? (
            <Typography variant="h6" component="div">
              {title}
            </Typography>
          ) : (
            title
          )}
          {showCloseButton && (
            <IconButton
              aria-label="close"
              onClick={handleCloseButtonClick}
              sx={{
                position: 'absolute',
                right: 8,
                top: 8,
                color: (theme) => theme.palette.grey[500],
              }}
            >
              <CloseIcon />
            </IconButton>
          )}
        </DialogTitle>
      )}
      <DialogContent>{children}</DialogContent>
      {actions && <DialogActions>{actions}</DialogActions>}
    </StyledDialog>
  );
};
