interface EditorMetrics {
  performance: {
    loadTime: number;
    renderTime: number;
    scrollFPS: number;
    memoryUsage: number;
  };

  features: {
    charactersDetected: number;
    chaptersIdentified: number;
    activeDecorations: number;
  };

  // Logging
  logMetrics(): void;
  exportPerformanceReport(): PerformanceReport;
}
