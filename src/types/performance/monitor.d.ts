declare module './performance/monitor' {
  export const performanceMonitor: {
    trackOperation: (operationName: string, duration: number) => void;
    trackMemoryUsage: (bytes: number) => void;
    trackError: (error: Error) => void;
    getMetrics: () => {
      operations: { [key: string]: number[] };
      memory: number[];
      errors: Error[];
    };
  };
} 
