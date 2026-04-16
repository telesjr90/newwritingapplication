import React from 'react';
import { Box } from '@/design-system/Box';
import { Flex } from '@/design-system/Flex';
import { useTheme } from '@/components/achievements/styles/theme';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon?: string;
  progress: number;
  isUnlocked: boolean;
  unlockedAt?: Date;
  category?: string;
  points?: number;
}

interface AchievementBadgeProps {
  achievement: Achievement;
  onClick?: (achievement: Achievement) => void;
  className?: string;
}

export const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  achievement,
  onClick,
  className = '',
}) => {
  const { theme } = useTheme();
  const {
    title,
    description,
    icon,
    progress,
    isUnlocked,
    unlockedAt,
    points,
  } = achievement;

  const handleClick = () => {
    if (onClick) {
      onClick(achievement);
    }
  };

  return (
    <Box
      className={`achievement-badge ${className}`}
      p="md"
      bg={isUnlocked ? theme.colors.primary[50] : theme.colors.gray[100]}
      border={`1px solid ${isUnlocked ? theme.colors.primary[200] : theme.colors.gray[200]}`}
      borderRadius="md"
      shadow="sm"
      onClick={handleClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
      role="article"
      aria-label={`Achievement: ${title}`}
    >
      <Flex gap="md" align="center">
        {icon && (
          <Box
            className="achievement-badge-icon"
            width="48px"
            height="48px"
            bg={isUnlocked ? theme.colors.primary[100] : theme.colors.gray[200]}
            borderRadius="md"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img src={icon} alt="" width="24" height="24" />
          </Box>
        )}
        <Box flex="1">
          <Flex justify="between" align="center" mb="xs">
            <Box
              as="h3"
              m="0"
              color={isUnlocked ? theme.colors.primary[900] : theme.colors.gray[700]}
              style={{ fontSize: theme.typography.fontSize.lg }}
            >
              {title}
            </Box>
            {points !== undefined && (
              <Box
                p="xs"
                bg={isUnlocked ? theme.colors.primary[100] : theme.colors.gray[200]}
                borderRadius="sm"
                color={isUnlocked ? theme.colors.primary[700] : theme.colors.gray[600]}
                style={{ fontSize: theme.typography.fontSize.sm }}
              >
                {points} points
              </Box>
            )}
          </Flex>
          <Box
            color={isUnlocked ? theme.colors.gray[700] : theme.colors.gray[600]}
            style={{ fontSize: theme.typography.fontSize.sm }}
            mb="sm"
          >
            {description}
          </Box>
          {!isUnlocked && progress > 0 && progress < 100 && (
            <Box
              className="achievement-badge-progress"
              height="4px"
              bg={theme.colors.gray[200]}
              borderRadius="full"
            >
              <Box
                height="100%"
                width={`${progress}%`}
                bg={theme.colors.primary[500]}
                borderRadius="full"
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </Box>
          )}
          {isUnlocked && unlockedAt && (
            <Box
              color={theme.colors.gray[500]}
              style={{ fontSize: theme.typography.fontSize.xs }}
            >
              Unlocked {unlockedAt.toLocaleDateString()}
            </Box>
          )}
        </Box>
      </Flex>
    </Box>
  );
}; 
