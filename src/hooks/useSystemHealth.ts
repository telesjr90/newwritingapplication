import { useEffect, useState } from 'react';
import { diagnostics } from '@/hooks/infrastructure/observability/monitoring';
import { SystemHealth } from '@/hooks/infrastructure/observability/types';

const DEFAULT_HEALTH: SystemHealth = {
  status: 'healthy',
  checks: {},
  timestamp: Date.now(),
};

export function useSystemHealth(checkInterval = 60000) {
  const [health, setHealth] = useState<SystemHealth>(DEFAULT_HEALTH);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const isHealthy = await diagnostics.checkHealth();
        const systemInfo = await diagnostics.getSystemInfo();
        const metrics = await diagnostics.collectMetrics();

        const newHealth: SystemHealth = {
          status: isHealthy ? 'healthy' : 'degraded',
          checks: {
            system: {
              status: isHealthy ? 'pass' : 'fail',
              timestamp: Date.now(),
            },
            memory: {
              status:
                metrics.memory.heapUsed / metrics.memory.heapTotal < 0.9
                  ? 'pass'
                  : 'fail',
              message: `Memory usage: ${(
                (metrics.memory.heapUsed / metrics.memory.heapTotal) *
                100
              ).toFixed(1)}%`,
              timestamp: Date.now(),
            },
            cpu: {
              status: metrics.cpu.system < 90 ? 'pass' : 'fail',
              message: `CPU usage: ${metrics.cpu.system.toFixed(1)}%`,
              timestamp: Date.now(),
            },
          },
          timestamp: Date.now(),
        };

        setHealth(newHealth);
      } catch (error) {
        setHealth({
          status: 'unhealthy',
          checks: {
            system: {
              status: 'fail',
              message: error instanceof Error ? error.message : 'Unknown error',
              timestamp: Date.now(),
            },
          },
          timestamp: Date.now(),
        });
      }
    };

    // Initial check
    checkHealth();

    // Set up interval
    const interval = setInterval(checkHealth, checkInterval);

    return () => {
      clearInterval(interval);
    };
  }, [checkInterval]);

  return health;
}
