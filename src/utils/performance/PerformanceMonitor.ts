// File moved from src/utils/performance/PerformanceMonitor.ts

export class PerformanceMonitor {
  private operations: Map<string, { startTime: number; endTime?: number }> = new Map();
  private errors: Map<string, Error[]> = new Map();

  startOperation(name: string): void {
    this.operations.set(name, { startTime: performance.now() });
  }

  endOperation(name: string): void {
    const operation = this.operations.get(name);
    if (operation) {
      operation.endTime = performance.now();
    }
  }

  recordError(operationName: string, error: unknown): void {
    const errors = this.errors.get(operationName) || [];
    errors.push(error instanceof Error ? error : new Error(String(error)));
    this.errors.set(operationName, errors);
  }

  getOperationDuration(name: string): number | undefined {
    const operation = this.operations.get(name);
    if (operation && operation.endTime) {
      return operation.endTime - operation.startTime;
    }
    return undefined;
  }

  getErrors(operationName: string): Error[] {
    return this.errors.get(operationName) || [];
  }

  dispose(): void {
    this.operations.clear();
    this.errors.clear();
  }
}
