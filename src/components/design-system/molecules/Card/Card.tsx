import {
  CardActions,
  CardContent,
  CardHeader,
  Card as MuiCard,
  CardProps as MuiCardProps,
  styled,
  Typography
} from '@mui/material';
import React from 'react';
import { useMonitoring } from '@/components/design-system/molecules/TextField/useMonitoring';

type CardVariant = 'default' | 'outlined' | 'elevated';

export interface CardProps extends Omit<MuiCardProps, 'variant' | 'title'> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  headerAction?: React.ReactNode;
  actions?: React.ReactNode;
  variant?: CardVariant;
  contentPadding?: number | string;
  trackingId?: string;
}

const StyledCard = styled(MuiCard, {
  shouldForwardProp: (prop) => !['contentPadding'].includes(prop as string),
})<{ contentPadding?: number | string }>(({ theme, contentPadding }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  '& .MuiCardContent-root': {
    padding: contentPadding ?? theme.spacing(2),
    flexGrow: 1,
  },
  '& .MuiCardHeader-root': {
    padding: theme.spacing(2),
  },
  '& .MuiCardActions-root': {
    padding: theme.spacing(1, 2),
    justifyContent: 'flex-end',
  },
  '&.elevated': {
    boxShadow: theme.shadows[3],
  },
}));

export const Card: React.FC<CardProps> = ({
  children,
  title,
  subtitle,
  headerAction,
  actions,
  variant = 'default',
  contentPadding,
  trackingId,
  onClick,
  ...props
}) => {
  const { trackEvent } = useMonitoring();

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (trackingId) {
        trackEvent('card_click', { cardId: trackingId });
      }
      onClick?.(event);
    },
    [onClick, trackEvent, trackingId]
  );

  return (
    <StyledCard
      variant={variant === 'elevated' ? 'elevation' : 'outlined'}
      className={variant}
      elevation={variant === 'elevated' ? 3 : undefined}
      contentPadding={contentPadding}
      onClick={onClick ? handleClick : undefined}
      {...props}
    >
      {(title || subtitle || headerAction) && (
        <CardHeader
          title={
            title && (
              <Typography variant="h6" component="div">
                {title}
              </Typography>
            )
          }
          subheader={subtitle}
          action={headerAction}
        />
      )}
      <CardContent>{children}</CardContent>
      {actions && <CardActions>{actions}</CardActions>}
    </StyledCard>
  );
};
