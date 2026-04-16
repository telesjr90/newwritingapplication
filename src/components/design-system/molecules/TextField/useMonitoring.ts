// TODO: Replace with actual monitoring integration in Sprint 2
export const useMonitoring = () => ({
  trackEvent: (eventName: string, data: Record<string, unknown>) => {
    console.log('Tracking event:', eventName, data);
  },
});
