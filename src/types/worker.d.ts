declare module 'worker' {
  // Import all types from the worker/core.ts file
  export * from './worker/core';

  // Add any additional type declarations specific to the module
  export interface WorkerOptions {
    maxWorkers?: number;
    taskTimeout?: number;
    errorHandling?: 'throw' | 'log' | 'retry';
  }
}
