export interface MemoryMetrics {
    jsHeapSizeLimit: number;
    totalJSHeapSize: number;
    usedJSHeapSize: number;
    timestamp: number;
}

export class PerformanceMonitor {
    private static metrics: Map<string, number[]> = new Map();
    private static memoryMetrics: MemoryMetrics[] = [];
    private static memoryTrackingInterval: NodeJS.Timeout | null = null;

    public static recordMetric(name: string, value: number): void {
        const metrics = this.metrics.get(name) || [];
        metrics.push(value);
        this.metrics.set(name, metrics);
    }

    public static getMetrics(name: string): number[] {
        return this.metrics.get(name) || [];
    }

    public static clearMetrics(): void {
        this.metrics.clear();
        this.memoryMetrics = [];
    }

    public static getAverageMetric(name: string): number {
        const metrics = this.getMetrics(name);
        if (metrics.length === 0) {return 0;}
        return metrics.reduce((sum, value) => sum + value, 0) / metrics.length;
    }

    public static startMemoryTracking(intervalMs: number = 5000): void {
        if (this.memoryTrackingInterval) {
            return;
        }

        this.memoryTrackingInterval = setInterval(() => {
            if (performance?.memory) {
                const memory = performance.memory as unknown as {
                    jsHeapSizeLimit: number;
                    totalJSHeapSize: number;
                    usedJSHeapSize: number;
                };

                this.memoryMetrics.push({
                    ...memory,
                    timestamp: Date.now(),
                });

                if (process.env.NODE_ENV === 'development') {
                    console.log('[Memory Metrics]', {
                        usedHeapPercentage: (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100,
                        totalHeapPercentage: (memory.totalJSHeapSize / memory.jsHeapSizeLimit) * 100,
                    });
                }
            }
        }, intervalMs);
    }

    public static stopMemoryTracking(): void {
        if (this.memoryTrackingInterval) {
            clearInterval(this.memoryTrackingInterval);
            this.memoryTrackingInterval = null;
        }
    }

    public static getMemoryMetrics(): MemoryMetrics[] {
        return this.memoryMetrics;
    }

    public static getLatestMemoryMetrics(): MemoryMetrics | null {
        return this.memoryMetrics[this.memoryMetrics.length - 1] || null;
    }
}
