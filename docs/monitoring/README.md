# Monitoring and Operations Guide

## Metrics

### Key Performance Indicators (KPIs)
1. Analysis Response Time
   - Target: < 1 second
   - Alert threshold: > 3 seconds

2. Error Rate
   - Target: < 0.1%
   - Alert threshold: > 1%

3. System Resource Usage
   - Memory: < 80%
   - CPU: < 70%
   - Disk: < 75%

### Prometheus Metrics
```
# Analysis metrics
dramatica_analysis_duration_seconds
dramatica_analysis_requests_total
dramatica_analysis_errors_total

# System metrics
dramatica_memory_usage_bytes
dramatica_cpu_usage_percent
dramatica_disk_usage_percent
```

## Alerting

### Alert Severity Levels
1. **Critical**
   - System unavailable
   - High error rate
   - Resource exhaustion

2. **Warning**
   - Slow response time
   - High resource usage
   - Cache miss rate increase

3. **Info**
   - Normal operational events
   - Performance degradation
   - System updates

### Alert Channels
- PagerDuty for Critical alerts
- Slack for Warning alerts
- Email for Info alerts

## Logging

### Log Levels
```javascript
{
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3
}
```

### Log Format
```json
{
  "timestamp": "ISO8601",
  "level": "ERROR|WARN|INFO|DEBUG",
  "service": "analysis-service",
  "message": "Error message",
  "metadata": {}
}
```

## Troubleshooting

### Common Issues
1. High Response Time
   - Check Redis cache hit rate
   - Monitor database performance
   - Review network latency

2. High Error Rate
   - Check input validation
   - Monitor third-party services
   - Review error logs

3. Resource Issues
   - Scale horizontally if needed
   - Review memory leaks
   - Check resource limits 

## Monitoring Documentation

### Overview

The application uses a multi-layered monitoring approach:
- Performance Monitoring
- Error Tracking
- User Analytics
- Resource Usage

### Performance Monitoring

#### Core Web Vitals

```typescript
import { getCLS, getFID, getLCP } from 'web-vitals';

function sendToAnalytics({ name, delta, id }) {
  monitoring.logMetric(name, {
    value: delta,
    id: id,
    timestamp: Date.now()
  });
}

getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getLCP(sendToAnalytics);
```

#### Custom Performance Metrics

```typescript
class PerformanceTracker {
  private metrics: Record<string, number[]> = {};

  track(name: string, value: number) {
    if (!this.metrics[name]) {
      this.metrics[name] = [];
    }
    this.metrics[name].push(value);

    // Report if threshold exceeded
    const average = this.getAverage(name);
    if (average > this.getThreshold(name)) {
      this.reportIssue(name, average);
    }
  }

  private getAverage(name: string): number {
    const values = this.metrics[name];
    return values.reduce((a, b) => a + b) / values.length;
  }

  private getThreshold(name: string): number {
    const thresholds = {
      'render': 16, // 60fps
      'api': 1000, // 1s
      'memory': 100 * 1024 * 1024 // 100MB
    };
    return thresholds[name] || Infinity;
  }

  private reportIssue(name: string, value: number) {
    monitoring.logAlert('performance_threshold_exceeded', {
      metric: name,
      value: value,
      threshold: this.getThreshold(name)
    });
  }
}
```

### Error Tracking

#### Error Boundary Configuration

```typescript
class MonitoredErrorBoundary extends React.Component {
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    monitoring.logError('react_error', {
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack
      },
      componentStack: info.componentStack,
      context: {
        url: window.location.href,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString()
      }
    });
  }
}
```

#### API Error Tracking

```typescript
const errorTrackingMiddleware = store => next => action => {
  if (action.type.endsWith('_FAILURE')) {
    monitoring.logError('api_error', {
      action: action.type,
      error: action.payload,
      state: store.getState()
    });
  }
  return next(action);
};
```

### Resource Monitoring

#### Memory Usage

```typescript
class MemoryMonitor {
  private readonly MEMORY_THRESHOLD = 0.9; // 90%
  private interval: NodeJS.Timer;

  start(intervalMs = 10000) {
    this.interval = setInterval(() => {
      this.checkMemory();
    }, intervalMs);
  }

  private checkMemory() {
    if (performance.memory) {
      const { usedJSHeapSize, jsHeapSizeLimit } = performance.memory;
      const usage = usedJSHeapSize / jsHeapSizeLimit;

      monitoring.logMetric('memory_usage', {
        value: usage,
        timestamp: Date.now()
      });

      if (usage > this.MEMORY_THRESHOLD) {
        this.handleHighMemory(usage);
      }
    }
  }

  private handleHighMemory(usage: number) {
    monitoring.logAlert('high_memory_usage', {
      usage: usage,
      timestamp: Date.now()
    });
  }

  stop() {
    clearInterval(this.interval);
  }
}
```

#### Network Usage

```typescript
class NetworkMonitor {
  private requests: Map<string, PerformanceResourceTiming> = new Map();

  start() {
    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach(entry => {
        if (entry.entryType === 'resource') {
          this.trackRequest(entry as PerformanceResourceTiming);
        }
      });
    });

    observer.observe({ entryTypes: ['resource'] });
  }

  private trackRequest(entry: PerformanceResourceTiming) {
    this.requests.set(entry.name, entry);

    monitoring.logMetric('network_request', {
      url: entry.name,
      duration: entry.duration,
      size: entry.transferSize,
      timestamp: Date.now()
    });
  }

  getStats() {
    const stats = {
      totalRequests: this.requests.size,
      totalSize: 0,
      averageDuration: 0
    };

    this.requests.forEach(entry => {
      stats.totalSize += entry.transferSize;
      stats.averageDuration += entry.duration;
    });

    stats.averageDuration /= this.requests.size;
    return stats;
  }
}
```

# Monitoring System Documentation

## Overview
The monitoring system provides comprehensive tracking of events, metrics, and errors across the application. It includes real-time monitoring, alerting, and visualization capabilities.

## Features
- Event tracking
- Performance metrics
- Error monitoring
- Real-time alerts
- Customizable dashboards
- Integration hooks

## Usage

### Basic Event Tracking
```typescript
import { monitoring } from '../services/monitoring';

// Log a simple event
monitoring.logEvent('user_action', { action: 'click_button' });

// Log an error
monitoring.logError('api_error', new Error('API request failed'));

// Log metrics
monitoring.logMetrics('memory_usage', {
  value: 0.75,
  timestamp: Date.now()
});
```

### Component Integration
```typescript
import { useMonitoring } from '../hooks/useMonitoring';

function MyComponent() {
  const { logEvent, logError, logMetric } = useMonitoring({
    componentName: 'MyComponent'
  });

  // Log component-specific events
  const handleClick = () => {
    logEvent('button_clicked');
  };

  // Track performance metrics
  useEffect(() => {
    logMetric('render_time', performance.now());
  });

  // Handle errors
  const handleError = (error: Error) => {
    logError(error);
  };
}
```

### Monitoring Dashboard
The monitoring dashboard provides real-time visualization of:
- System metrics (CPU, Memory)
- Error rates and alerts
- Event logs
- Performance trends

## Alert Configuration
Alerts can be configured for various thresholds:
- Error rate > 5%
- Response time > 1000ms
- Memory usage > 90%
- CPU usage > 80%

## Best Practices
1. Use meaningful event names
2. Include relevant context in event data
3. Set appropriate alert thresholds
4. Monitor performance metrics regularly
5. Handle errors gracefully with proper logging

## API Reference
See [Monitoring API Documentation](./api.md) for detailed API reference.