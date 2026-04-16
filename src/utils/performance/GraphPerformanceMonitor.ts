import { performanceMonitor } from '@/utils/performance/performance/monitor';

interface PerformanceMetrics {
  renderTime: number;
  frameRate: number;
  nodeCount: number;
  memoryUsage: number;
}

class GraphPerformanceMonitor {
  private lastRenderTime: number = 0;
  private frameCount: number = 0;
  private metrics: PerformanceMetrics = {
    renderTime: 0,
    frameRate: 0,
    nodeCount: 0,
    memoryUsage: 0
  };

  startFrame(): void {
    this.lastRenderTime = performance.now();
    performanceMonitor.mark('graph-frame-start');
  }

  endFrame(nodeCount: number): void {
    const currentTime = performance.now();
    const renderTime = currentTime - this.lastRenderTime;
    
    this.frameCount++;
    this.metrics.renderTime = renderTime;
    this.metrics.nodeCount = nodeCount;
    
    // Calculate FPS over last second
    if (currentTime - this.lastRenderTime >= 1000) {
      this.metrics.frameRate = this.frameCount;
      this.frameCount = 0;
    }

    // Track memory usage if available
    if ((performance as any).memory) {
      this.metrics.memoryUsage = (performance as any).memory.usedJSHeapSize;
    }

    // Log metrics if performance thresholds are exceeded
    if (renderTime > 16.67) { // More than 60fps
      performanceMonitor.mark('graph-render-slow');
      performanceMonitor.measure('graph-render-time', 'graph-frame-start', 'graph-render-slow');
    }

    if (this.metrics.frameRate < 30) {
      performanceMonitor.mark('graph-fps-low');
      performanceMonitor.measure('graph-fps', 'graph-frame-start', 'graph-fps-low');
    }
  }

  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  checkPerformance(): boolean {
    return (
      this.metrics.renderTime < 16.67 && // 60fps target
      this.metrics.frameRate >= 30 &&
      (!('memory' in performance) || this.metrics.memoryUsage < 100 * 1024 * 1024) // 100MB limit
    );
  }

  cleanup(): void {
    this.metrics = {
      renderTime: 0,
      frameRate: 0,
      nodeCount: 0,
      memoryUsage: 0
    };
    this.frameCount = 0;
    performanceMonitor.clearMarks();
    performanceMonitor.clearMeasures();
  }
}

export const graphPerformanceMonitor = new GraphPerformanceMonitor(); 
