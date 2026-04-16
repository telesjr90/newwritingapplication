import React, { useEffect } from 'react';
import { Box } from '@/design-system/Box';
import { Flex } from '@/design-system/Flex';
import { useTheme } from '@/components/achievements/styles/theme';
import { Achievement } from '@/components/achievements/AchievementBadge';

interface AchievementNotificationProps {
  achievement: Achievement;
  onClose?: () => void;
  duration?: number;
  className?: string;
}

export const AchievementNotification: React.FC<AchievementNotificationProps> = ({
  achievement,
  onClose,
  duration = 5000,
  className = '',
}) => {
  const { theme } = useTheme();

  useEffect(() => {
    if (duration && onClose) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  return (
    <Box
      className={`achievement-notification ${className}`}
      p="md"
      bg={theme.colors.primary[50]}
      border={`1px solid ${theme.colors.primary[200]}`}
      borderRadius="md"
      shadow="md"
      role="alert"
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: '2rem',
        right: '2rem',
        maxWidth: '400px',
        zIndex: 1000,
        animation: 'slide-in 0.3s ease-out',
      }}
    >
      <Flex gap="md" align="center">
        {achievement.icon && (
          <Box
            className="achievement-notification-icon"
            width="40px"
            height="40px"
            bg={theme.colors.primary[100]}
            borderRadius="md"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img src={achievement.icon} alt="" width="24" height="24" />
          </Box>
        )}
        <Box flex="1">
          <Box
            color={theme.colors.primary[900]}
            style={{ fontSize: theme.typography.fontSize.sm }}
            mb="xs"
          >
            Achievement Unlocked!
          </Box>
          <Box
            as="h4"
            m="0"
            mb="xs"
            color={theme.colors.primary[700]}
            style={{ fontSize: theme.typography.fontSize.md }}
          >
            {achievement.title}
          </Box>
          {achievement.points !== undefined && (
            <Box
              color={theme.colors.primary[600]}
              style={{ fontSize: theme.typography.fontSize.sm }}
            >
              +{achievement.points} points
            </Box>
          )}
        </Box>
        {onClose && (
          <Box
            as="button"
            p="xs"
            bg="transparent"
            border="none"
            color={theme.colors.gray[500]}
            style={{
              cursor: 'pointer',
              fontSize: theme.typography.fontSize.lg,
              lineHeight: 1,
            }}
            onClick={onClose}
            aria-label="Close notification"
          >
            ×
          </Box>
        )}
      </Flex>
      <style>
        {`
          @keyframes slide-in {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
        `}
      </style>
    </Box>
  );
}; 
