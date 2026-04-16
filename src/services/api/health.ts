interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  version: string;
  timestamp: string;
  environment: string;
  checks: {
    database?: boolean;
    api?: boolean;
    cache?: boolean;
  };
}

export async function checkHealth(): Promise<HealthStatus> {
  const checks = {
    database: true, // Add actual DB check here
    api: true,      // Add actual API check here
    cache: true     // Add actual cache check here
  };

  const isHealthy = Object.values(checks).every(Boolean);

  return {
    status: isHealthy ? 'healthy' : 'unhealthy',
    version: import.meta.env.VITE_APP_VERSION || '1.0.0',
    timestamp: new Date().toISOString(),
    environment: import.meta.env.MODE,
    checks
  };
} 