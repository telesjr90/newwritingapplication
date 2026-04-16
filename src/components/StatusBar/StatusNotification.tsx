import { motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from 'lucide-react';
import React from 'react';

export interface StatusNotification {
  id: string;
  type: 'info' | 'success' | 'error' | 'warning';
  message: string;
  duration?: number;
}

interface StatusNotificationProps {
  notification: StatusNotification;
  onDismiss: (id: string) => void;
}

const iconMap = {
  info: Info,
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
};

const colorMap = {
  info: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20',
  success: 'text-green-500 bg-green-50 dark:bg-green-900/20',
  error: 'text-red-500 bg-red-50 dark:bg-red-900/20',
  warning: 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20',
};

const StatusNotification: React.FC<StatusNotificationProps> = ({ notification, onDismiss }) => {
  const Icon = iconMap[notification.type];

  React.useEffect(() => {
    if (notification.duration) {
      const timer = setTimeout(() => {
        onDismiss(notification.id);
      }, notification.duration);
      return () => clearTimeout(timer);
    }
  }, [notification.id, notification.duration, onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`flex items-center gap-2 px-3 py-2 rounded-md ${colorMap[notification.type]}`}
    >
      <Icon className="w-4 h-4" />
      <span className="text-sm">{notification.message}</span>
      <button
        onClick={() => onDismiss(notification.id)}
        className="ml-2 p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-full"
      >
        <X className="w-3 h-3" />
      </button>
    </motion.div>
  );
};

export default StatusNotification;
