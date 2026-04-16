import { useEffect, useCallback, useState } from 'react';
import { performanceMonitor } from '@/hooks/utils/performance';

interface PerformanceThresholds {
  apiLatency: number;
  renderTime: number;
  memoryUsage: number;
}

interface PerformanceAlert {
  type: 'apiLatency' | 'renderTime' | 'memoryUsage';
  message: string;
  value: number;
  threshold: number;
  timestamp: number;
}

const DEFAULT_THRESHOLDS: PerformanceThresholds = {
  apiLatency: 1000, // 1 second
  renderTime: 100,  // 100ms
  memoryUsage: 100 * 1024 * 1024 // 100MB
};

export const usePerformanceMonitoring = (
  customThresholds?: Partial<PerformanceThresholds>,
  onAlert?: (alert: PerformanceAlert) => void
) => {
  const [metrics, setMetrics] = useState(performanceMonitor.getMetrics());
  const [alerts, setAlerts] = useState<PerformanceAlert[]>([]);
  const thresholds = { ...DEFAULT_THRESHOLDS, ...customThresholds };

  const checkThresholds = useCallback(() => {
    const currentMetrics = performanceMonitor.getMetrics();
    const newAlerts: PerformanceAlert[] = [];

    // Check API Latency
    if (currentMetrics.apiLatency > thresholds.apiLatency) {
      newAlerts.push({
        type: 'apiLatency',
        message: `API latency (${currentMetrics.apiLatency.toFixed(2)}ms) exceeds threshold (${thresholds.apiLatency}ms)`,
        value: currentMetrics.apiLatency,
        threshold: thresholds.apiLatency,
        timestamp: Date.now()
      });
    }

    // Check Render Time
    if (currentMetrics.renderTime > thresholds.renderTime) {
      newAlerts.push({
        type: 'renderTime',
        message: `Render time (${currentMetrics.renderTime.toFixed(2)}ms) exceeds threshold (${thresholds.renderTime}ms)`,
        value: currentMetrics.renderTime,
        threshold: thresholds.renderTime,
        timestamp: Date.now()
      });
    }

    // Check Memory Usage
    if (currentMetrics.memoryUsage > thresholds.memoryUsage) {
      newAlerts.push({
        type: 'memoryUsage',
        message: `Memory usage (${(currentMetrics.memoryUsage / 1024 / 1024).toFixed(2)}MB) exceeds threshold (${thresholds.memoryUsage / 1024 / 1024}MB)`,
        value: currentMetrics.memoryUsage,
        threshold: thresholds.memoryUsage,
        timestamp: Date.now()
      });
    }

    if (newAlerts.length > 0) {
      setAlerts((prevAlerts: PerformanceAlert[]) => [...prevAlerts, ...newAlerts]);
      newAlerts.forEach((alert: PerformanceAlert) => onAlert?.(alert));
    }

    setMetrics(currentMetrics);
  }, [thresholds, onAlert]);

  useEffect(() => {
    // Initial check
    checkThresholds();

    // Set up periodic monitoring
    const intervalId = setInterval(checkThresholds, 5000); // Check every 5 seconds

    return () => {
      clearInterval(intervalId);
    };
  }, [checkThresholds]);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  const getRecentAlerts = useCallback((seconds: number = 300) => {
    const cutoff = Date.now() - seconds * 1000;
    return alerts.filter((alert: PerformanceAlert) => alert.timestamp >= cutoff);
  }, [alerts]);

  return {
    metrics,
    alerts,
    clearAlerts,
    getRecentAlerts,
    thresholds
  };
}; 
