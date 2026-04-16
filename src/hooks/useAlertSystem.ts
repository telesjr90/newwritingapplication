import { useState, useEffect } from 'react';
import { Alert } from '@/hooks/types/monitoring';
import { monitoringService } from '@/hooks/services/monitoring';

export const useAlertSystem = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    const subscription = monitoringService.subscribeToAlerts((newAlert: Alert) => {
      setAlerts((current: Alert[]) => [...current, newAlert]);
    });

    return () => subscription.unsubscribe();
  }, []);

  const dismissAlert = (alertId: string) => {
    setAlerts((current: Alert[]) => current.filter(alert => alert.id !== alertId));
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts((current: Alert[]) =>
      current.map((alert: Alert) =>
        alert.id === alertId
          ? { ...alert, acknowledged: true }
          : alert
      )
    );
  };

  return {
    alerts,
    dismissAlert,
    acknowledgeAlert
  };
}; 
