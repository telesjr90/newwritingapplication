# Observability Infrastructure

This module provides comprehensive observability features for the application, including logging, monitoring, and performance tracking.

## Components

### Logging Service

The logging service provides a centralized way to handle application logs with different severity levels and structured context.

```typescript
import { loggingService } from './logging/logging-service';

// Basic usage
loggingService.info('User action completed', { userId: '123' });
loggingService.error('Operation failed', error, { operation: 'save' });
```

Features:

- Multiple log levels (DEBUG, INFO, WARN, ERROR)
- Structured context support
- Error object handling
- Development console output
- Log rotation with max entries limit

### Monitoring Service

The monitoring service tracks application metrics and health status.

```typescript
import { useMonitoring } from '../../hooks/useMonitoring';

const { logEvent, logError, collectMetrics, checkHealth } = useMonitoring({
  enabled: true,
  sampleRate: 5000,
});
```

Features:

- Performance metrics collection
- Memory usage tracking
- Health checks
- Custom event logging
- Error tracking

## Types

### Log Levels

```typescript
enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}
```

### Metrics

```typescript
interface MetricData {
  name: string;
  value: number;
  labels?: Record<string, string>;
  timestamp?: number;
}
```

### Health Status

```typescript
interface SystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  checks: {
    [key: string]: {
      status: 'pass' | 'fail';
      message?: string;
      timestamp: number;
    };
  };
  timestamp: number;
}
```

## Usage Guidelines

1. Logging

   - Use appropriate log levels
   - Include relevant context
   - Handle errors properly
   - Don't log sensitive information

2. Monitoring

   - Set appropriate sampling rates
   - Monitor critical paths
   - Track important user actions
   - Set up alerts for anomalies

3. Performance
   - Track core web vitals
   - Monitor memory usage
   - Watch for memory leaks
   - Set performance budgets

## Testing

The observability components are thoroughly tested:

```bash
# Run unit tests
npm test src/__tests__/services/logging
npm test src/__tests__/services/monitoring
```

## Configuration

Environment variables:

- `NODE_ENV`: Controls console output
- `LOG_LEVEL`: Sets minimum log level
- `METRICS_SAMPLE_RATE`: Controls metrics collection frequency

## Best Practices

1. Logging

   - Log meaningful events
   - Include contextual data
   - Use structured logging
   - Follow log level guidelines

2. Monitoring

   - Monitor critical paths
   - Set up alerts
   - Track user interactions
   - Measure performance

3. Error Handling
   - Log all errors
   - Include stack traces
   - Add context
   - Track error frequency
