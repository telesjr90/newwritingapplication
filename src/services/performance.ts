interface PerformanceMetrics {
  firstPaint: number;
  timeToInteractive: number;
  layoutShift: number;
  frameRate: number;
}

class PerformanceService {
  private metrics: PerformanceMetrics = {
    firstPaint: 0,
    timeToInteractive: 0,
    layoutShift: 0,
    frameRate: 0,
  };

  public measureFirstPaint(): void {
    const paintEntries = performance.getEntriesByType('paint');
    const firstPaint = paintEntries.find(entry => entry.name === 'first-paint');
    if (firstPaint) {
      this.metrics.firstPaint = firstPaint.startTime;
    }
  }

  public measureTimeToInteractive(): void {
    // Use Long Tasks API to detect when the main thread is free
    const observer = new PerformanceObserver(list => {
      const entries = list.getEntries();
      const lastTask = entries[entries.length - 1];
      if (lastTask) {
        this.metrics.timeToInteractive = lastTask.startTime + lastTask.duration;
      }
    });

    observer.observe({ entryTypes: ['longtask'] });
  }

  public measureLayoutShift(): void {
    // Use Layout Instability API to measure CLS
    const observer = new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) {
          this.metrics.layoutShift += (entry as any).value;
        }
      }
    });

    observer.observe({ entryTypes: ['layout-shift'] });
  }

  public measureFrameRate(): void {
    let lastTime = performance.now();
    let frames = 0;

    const measure = () => {
      const now = performance.now();
      frames++;

      if (now >= lastTime + 1000) {
        this.metrics.frameRate = frames;
        frames = 0;
        lastTime = now;
      }

      requestAnimationFrame(measure);
    };

    requestAnimationFrame(measure);
  }

  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }
}

export const performanceService = new PerformanceService();
