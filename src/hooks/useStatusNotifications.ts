import type { StatusNotification } from '@/components/StatusBar/StatusNotification';
import { useCallback, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

interface UseStatusNotificationsResult {
  notifications: StatusNotification[];
  addNotification: (notification: Omit<StatusNotification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

const DEFAULT_DURATION = 5000;
const MAX_NOTIFICATIONS = 3;

export const useStatusNotifications = (): UseStatusNotificationsResult => {
  const [notifications, setNotifications] = useState<StatusNotification[]>([]);

  const addNotification = useCallback((notification: Omit<StatusNotification, 'id'>) => {
    const id = uuidv4();
    const duration = notification.duration ?? DEFAULT_DURATION;

    setNotifications(currentNotifications => {
      // Remove oldest notifications if we exceed the maximum
      const updatedNotifications = [...currentNotifications];
      if (updatedNotifications.length >= MAX_NOTIFICATIONS) {
        updatedNotifications.shift(); // Remove the oldest notification
      }

      return [...updatedNotifications, { ...notification, id, duration }];
    });

    // Automatically remove the notification after duration
    if (duration !== Infinity) {
      setTimeout(() => {
        removeNotification(id);
      }, duration);
    }
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(currentNotifications =>
      currentNotifications.filter(notification => notification.id !== id)
    );
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  return {
    notifications,
    addNotification,
    removeNotification,
    clearNotifications,
  };
};

export default useStatusNotifications;
