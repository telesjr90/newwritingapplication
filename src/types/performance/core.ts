import type { PerformanceMetrics } from './metrics';
import type { MonitorConfig } from './monitor';
import type { OptimizationConfig } from './optimizations';

export type { MonitorConfig, OptimizationConfig, PerformanceMetrics };

export interface PerformanceConfig {
  metrics: PerformanceMetrics;
  optimization: OptimizationConfig;
  monitoring: MonitorConfig;
}

export interface PerformanceMonitor {
  start(): void;
  stop(): void;
  getMetrics(): PerformanceMetrics;
  reset(): void;
}

export interface PerformanceOptimizer {
  optimize(config: OptimizationConfig): void;
  getOptimizations(): string[];
  reset(): void;
}
