import React, { useState, useCallback } from 'react';
import { Box } from '@/design-system/Box';
import { Achievement } from '@/components/achievements/AchievementBadge';
import { AchievementNotification } from '@/components/achievements/AchievementNotification';

interface NotificationItem {
  id: string;
  achievement: Achievement;
  timestamp: number;
}

interface AchievementNotificationManagerProps {
  maxNotifications?: number;
  duration?: number;
  className?: string;
}

export const AchievementNotificationManager: React.FC<AchievementNotificationManagerProps> = ({
  maxNotifications = 3,
  duration = 5000,
  className = '',
}) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const addNotification = useCallback((achievement: Achievement) => {
    setNotifications(current => {
      const newNotification: NotificationItem = {
        id: `${achievement.id}-${Date.now()}`,
        achievement,
        timestamp: Date.now(),
      };

      const updated = [newNotification, ...current]
        .slice(0, maxNotifications)
        .sort((a, b) => b.timestamp - a.timestamp);

      return updated;
    });
  }, [maxNotifications]);

  const removeNotification = useCallback((notificationId: string) => {
    setNotifications(current =>
      current.filter(notification => notification.id !== notificationId)
    );
  }, []);

  return (
    <Box
      className={`achievement-notification-manager ${className}`}
      style={{
        position: 'fixed',
        bottom: '2rem',
        right: '2rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        zIndex: 1000,
        pointerEvents: 'none',
      }}
    >
      {notifications.map(({ id, achievement }) => (
        <Box key={id} style={{ pointerEvents: 'auto' }}>
          <AchievementNotification
            achievement={achievement}
            onClose={() => removeNotification(id)}
            duration={duration}
          />
        </Box>
      ))}
    </Box>
  );
};

// Export a singleton instance for global usage
let notificationManager: AchievementNotificationManager | null = null;

export class AchievementNotificationManager {
  private static maxNotifications = 3;
  private static duration = 5000;
  private static addNotification: ((achievement: Achievement) => void) | null = null;

  static init(add: (achievement: Achievement) => void) {
    this.addNotification = add;
  }

  static show(achievement: Achievement) {
    if (this.addNotification) {
      this.addNotification(achievement);
    }
  }

  static setMaxNotifications(max: number) {
    this.maxNotifications = max;
  }

  static setDuration(duration: number) {
    this.duration = duration;
  }

  static getInstance() {
    if (!notificationManager) {
      notificationManager = new AchievementNotificationManager();
    }
    return notificationManager;
  }
} 