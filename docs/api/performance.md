# Performance Monitoring API Documentation

## Overview

The Performance Monitor provides a comprehensive system for tracking and analyzing performance metrics in the Writing Assistant application. It handles task duration tracking, memory usage monitoring, and CPU usage monitoring.

## Key Features

- Task duration tracking
- Memory usage monitoring
- CPU usage monitoring
- Performance optimization
- Metric aggregation and analysis

## API Reference

### PerformanceMonitor

A singleton class that manages all performance monitoring features.

```typescript
class PerformanceMonitor {
  static getInstance(): PerformanceMonitor;
}
```

#### Initialization

The monitor is automatically initialized when first accessed. It sets up performance observers and default configurations.

```typescript
const monitor = PerformanceMonitor.getInstance();
```

### Task Monitoring

#### startTask

Starts monitoring a specific task.

```typescript
startTask(taskId: string, options?: TaskOptions): void
```

#### endTask

Ends monitoring for a specific task and returns performance metrics.

```typescript
endTask(taskId: string): TaskMetrics
```

**Example:**

```typescript
// Monitor character analysis performance
monitor.startTask('characterAnalysis');
// ... perform character analysis
const metrics = monitor.endTask('characterAnalysis');
```

### Memory Monitoring

#### getMemoryUsage

Returns current memory usage statistics.

```typescript
getMemoryUsage(): MemoryMetrics
```

#### trackMemoryUsage

Starts tracking memory usage over time.

```typescript
trackMemoryUsage(interval: number): void
```

**Example:**

```typescript
// Get current memory usage
const memoryMetrics = monitor.getMemoryUsage();

// Track memory usage every 5 seconds
monitor.trackMemoryUsage(5000);
```

### CPU Monitoring

#### getCPUUsage

Returns current CPU usage statistics.

```typescript
getCPUUsage(): CPUMetrics
```

#### trackCPUUsage

Starts tracking CPU usage over time.

```typescript
trackCPUUsage(interval: number): void
```

**Example:**

```typescript
// Get current CPU usage
const cpuMetrics = monitor.getCPUUsage();

// Track CPU usage every 10 seconds
monitor.trackCPUUsage(10000);
```

### Performance Analysis

#### analyzePerformance

Analyzes performance metrics for a specific time period.

```typescript
analyzePerformance(startTime: number, endTime: number): PerformanceAnalysis
```

#### getAverageMetrics

Returns average performance metrics for a specific metric type.

```typescript
getAverageMetrics(metricType: string): AverageMetrics
```

**Example:**

```typescript
// Analyze performance for the last hour
const analysis = monitor.analyzePerformance(Date.now() - 3600000, Date.now());

// Get average task duration
const avgMetrics = monitor.getAverageMetrics('taskDuration');
```

## Interfaces

### TaskOptions

```typescript
interface TaskOptions {
  priority?: 'high' | 'medium' | 'low';
  threshold?: number;
  tags?: string[];
}
```

### TaskMetrics

```typescript
interface TaskMetrics {
  taskId: string;
  startTime: number;
  endTime: number;
  duration: number;
  memoryUsage: MemoryMetrics;
  cpuUsage: CPUMetrics;
}
```

### MemoryMetrics

```typescript
interface MemoryMetrics {
  heapUsed: number;
  heapTotal: number;
  external: number;
  jsHeapSizeLimit: number;
}
```

### CPUMetrics

```typescript
interface CPUMetrics {
  usage: number;
  userTime: number;
  systemTime: number;
  idleTime: number;
}
```

## Default Configuration

### Task Thresholds

```typescript
{
  characterAnalysis: 500, // ms
  textProcessing: 200,   // ms
  stateUpdate: 100,      // ms
  rendering: 50          // ms
}
```

### Monitoring Intervals

```typescript
{
  memory: 5000,  // 5 seconds
  cpu: 10000,    // 10 seconds
  metrics: 1000  // 1 second
}
```

## Best Practices

1. **Task Monitoring**

   - Use meaningful task IDs
   - Set appropriate thresholds
   - Group related tasks with tags

2. **Resource Monitoring**

   - Monitor memory usage regularly
   - Track CPU usage for intensive operations
   - Set up alerts for threshold violations

3. **Performance Analysis**

   - Analyze trends over time
   - Compare metrics across different scenarios
   - Identify performance bottlenecks

4. **Optimization**
   - Focus on high-impact improvements
   - Monitor before and after optimization
   - Document performance changes

## Performance Requirements

The performance monitor helps meet the following requirements:

- **Task Duration**

  - Character analysis < 500ms
  - Text processing < 200ms
  - State updates < 100ms
  - Rendering < 50ms

- **Memory Usage**

  - Peak heap usage < 100MB
  - Stable memory growth
  - Regular garbage collection

- **CPU Usage**
  - Average CPU < 30%
  - Peak CPU < 80%
  - Efficient background processing

## Integration Example

```typescript
// Initialize the monitor
const performance = PerformanceMonitor.getInstance();

// Monitor a complex task
function analyzeText(text: string) {
  performance.startTask('textAnalysis', {
    priority: 'high',
    threshold: 500,
    tags: ['analysis', 'nlp'],
  });

  try {
    // Perform text analysis
    const result = processText(text);

    // End monitoring and get metrics
    const metrics = performance.endTask('textAnalysis');

    // Check if performance meets requirements
    if (metrics.duration > 500) {
      console.warn('Text analysis exceeded threshold', metrics);
    }

    return result;
  } catch (error) {
    // Always end monitoring, even on error
    performance.endTask('textAnalysis');
    throw error;
  }
}

// Track resource usage
performance.trackMemoryUsage(5000);
performance.trackCPUUsage(10000);

// Analyze performance periodically
setInterval(() => {
  const analysis = performance.analyzePerformance(
    Date.now() - 3600000,
    Date.now()
  );

  // Log performance report
  console.log('Hourly performance report', analysis);
}, 3600000);
```
