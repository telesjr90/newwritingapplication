interface MemoryManager {
  // Memory thresholds
  maxMemoryUsage: 50 * 1024 * 1024; // 50MB
  warningThreshold: 40 * 1024 * 1024; // 40MB

  // Cleanup strategies
  cleanupStrategies: {
    unloadInactiveSegments(): void;
    clearDecorationCache(): void;
    reduceHistoryBuffer(): void;
  };

  // Monitoring
  memoryUsageMonitor: {
    checkInterval: 5000; // 5 seconds
    onThresholdExceeded: () => void;
  };
}
