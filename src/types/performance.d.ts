declare module 'performance' {
  // Import all types from the performance/core.ts file
  export * from './performance/core';

  // Add any additional type declarations specific to the module
  export interface PerformanceOptions {
    enableMonitoring?: boolean;
    enableOptimization?: boolean;
    metricsInterval?: number;
  }
}
