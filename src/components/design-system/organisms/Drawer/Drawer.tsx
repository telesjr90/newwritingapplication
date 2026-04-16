import CloseIcon from '@mui/icons-material/Close';
import {
  Box,
  IconButton,
  Drawer as MuiDrawer,
  DrawerProps as MuiDrawerProps,
  styled,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import React from 'react';
import { useMonitoring } from '@/components/design-system/molecules/TextField/useMonitoring';

export interface DrawerProps extends Omit<MuiDrawerProps, 'title'> {
  title?: React.ReactNode;
  showCloseButton?: boolean;
  contentPadding?: number | string;
  headerPadding?: number | string;
  footerPadding?: number | string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  width?: number | string;
  height?: number | string;
  trackingId?: string;
}

const DrawerContainer = styled(Box, {
  shouldForwardProp: (prop) =>
    !['contentPadding', 'headerPadding', 'footerPadding'].includes(
      prop as string
    ),
})<{
  contentPadding?: number | string;
  headerPadding?: number | string;
  footerPadding?: number | string;
}>(({ theme, contentPadding, headerPadding, footerPadding }) => ({
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  '& .drawer-header': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: headerPadding ?? theme.spacing(2),
    borderBottom: `1px solid ${theme.palette.divider}`,
  },
  '& .drawer-content': {
    flex: 1,
    padding: contentPadding ?? theme.spacing(3),
    overflowY: 'auto',
  },
  '& .drawer-footer': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: theme.spacing(2),
    padding: footerPadding ?? theme.spacing(2),
    borderTop: `1px solid ${theme.palette.divider}`,
  },
  '& .drawer-close': {
    marginLeft: theme.spacing(2),
  },
}));

export const Drawer: React.FC<DrawerProps> = ({
  title,
  showCloseButton = true,
  contentPadding,
  headerPadding,
  footerPadding,
  header,
  footer,
  width = 300,
  height = '100%',
  anchor = 'right',
  trackingId,
  children,
  ...props
}) => {
  const theme = useTheme();
  const { trackEvent } = useMonitoring();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const handleClose = React.useCallback(
    (event: {}, reason: 'backdropClick' | 'escapeKeyDown') => {
      props.onClose?.(event, reason);

      if (trackingId) {
        trackEvent('drawer_close', {
          drawerId: trackingId,
          reason,
        });
      }
    },
    [props.onClose, trackEvent, trackingId]
  );

  const handleCloseButtonClick = React.useCallback(
    (event: React.MouseEvent) => {
      props.onClose?.(event, 'backdropClick');

      if (trackingId) {
        trackEvent('drawer_close', {
          drawerId: trackingId,
          reason: 'closeButton',
        });
      }
    },
    [props.onClose, trackEvent, trackingId]
  );

  React.useEffect(() => {
    if (props.open && trackingId) {
      trackEvent('drawer_open', {
        drawerId: trackingId,
        anchor,
      });
    }
  }, [props.open, trackingId, trackEvent, anchor]);

  const drawerStyle = React.useMemo(() => {
    const style: React.CSSProperties = {};

    if (['left', 'right'].includes(anchor)) {
      style.width = fullScreen ? '100%' : width;
    } else {
      style.height = height;
    }

    return style;
  }, [anchor, width, height, fullScreen]);

  const renderHeader = () => {
    if (header) {return header;}
    if (!title && !showCloseButton) {return null;}

    return (
      <div className="drawer-header">
        {typeof title === 'string' ? (
          <Typography variant="h6" component="h2">
            {title}
          </Typography>
        ) : (
          title
        )}
        {showCloseButton && (
          <IconButton
            className="drawer-close"
            size="small"
            onClick={handleCloseButtonClick}
            aria-label="close drawer"
          >
            <CloseIcon />
          </IconButton>
        )}
      </div>
    );
  };

  return (
    <MuiDrawer
      anchor={anchor}
      {...props}
      onClose={handleClose}
      PaperProps={{
        ...props.PaperProps,
        style: {
          ...props.PaperProps?.style,
          ...drawerStyle,
        },
      }}
    >
      <DrawerContainer
        contentPadding={contentPadding}
        headerPadding={headerPadding}
        footerPadding={footerPadding}
      >
        {renderHeader()}
        <div className="drawer-content">{children}</div>
        {footer && <div className="drawer-footer">{footer}</div>}
      </DrawerContainer>
    </MuiDrawer>
  );
};

// Drawer Manager for handling multiple drawers
export interface DrawerConfig extends Omit<DrawerProps, 'open'> {
  id: string;
}

interface DrawerManagerProps {
  maxDrawers?: number;
}

export const DrawerManager: React.FC<DrawerManagerProps> = ({
  maxDrawers = 3,
}) => {
  const [drawers, setDrawers] = React.useState<DrawerConfig[]>([]);

  const addDrawer = React.useCallback(
    (config: Omit<DrawerConfig, 'id'>) => {
      const id = Math.random().toString(36).substr(2, 9);
      setDrawers((prev) => {
        const next = [...prev, { ...config, id }];
        return next.slice(-maxDrawers);
      });
      return id;
    },
    [maxDrawers]
  );

  const removeDrawer = React.useCallback((id: string) => {
    setDrawers((prev) => prev.filter((drawer) => drawer.id !== id));
  }, []);

  return (
    <>
      {drawers.map((drawer) => (
        <Drawer
          key={drawer.id}
          {...drawer}
          open={true}
          onClose={(event, reason) => {
            drawer.onClose?.(event, reason);
            removeDrawer(drawer.id);
          }}
        />
      ))}
    </>
  );
};
