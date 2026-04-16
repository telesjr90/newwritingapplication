declare module './performance/optimizations' {
  export function optimizeChunkSize(data: any[], processingTime: number): number;
  export function optimizeWorkerCount(workload: number, avgProcessingTime: number): number;
  export function optimizeMemoryUsage(currentUsage: number, threshold: number): void;
} 
