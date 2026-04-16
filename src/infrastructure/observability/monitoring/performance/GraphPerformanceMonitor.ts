import { metrics } from '../metrics';
import { PerformanceMonitor } from './PerformanceMonitor';

export class GraphPerformanceMonitor extends PerformanceMonitor {
  constructor() {
    super('graph');
  }

  recordNodeCount(count: number) {
    metrics.recordMetric('graph_node_count', count);
  }

  recordEdgeCount(count: number) {
    metrics.recordMetric('graph_edge_count', count);
  }

  recordGraphDensity(density: number) {
    metrics.recordMetric('graph_density', density);
  }

  recordTraversalTime(algorithm: string, duration: number) {
    metrics.recordMetric('graph_traversal_time', duration, {
      algorithm,
    });
  }

  recordMemoryUsage(bytes: number) {
    metrics.recordMetric('graph_memory_usage', bytes);
  }
}
