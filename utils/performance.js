'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.performanceService = exports.performanceMonitor = void 0;
/**
 * Singleton class responsible for monitoring and collecting performance metrics.
 * @class PerformanceMonitor
 */
class PerformanceMonitor {
  constructor() {
    this.metrics = [];
  }
  /**
   * Gets the singleton instance of PerformanceMonitor.
   * @returns {PerformanceMonitor} The singleton instance
   */
  static getInstance() {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }
  /**
   * Measures the duration of an API call and records the metric.
   * @param {string} name - The API endpoint being called
   * @param {function} apiCall - The API call function
   * @returns {Promise<any>} The result of the API call
   */
  async measureApiCall(name, apiCall) {
    const startTime = Date.now();
    try {
      const result = await apiCall();
      const duration = Date.now() - startTime;
      this.metrics.push({
        type: 'api',
        name,
        duration,
        timestamp: Date.now(),
      });
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.metrics.push({
        type: 'api',
        name,
        duration,
        error: true,
        timestamp: Date.now(),
      });
      throw error;
    }
  }
  /**
   * Records the render time for a component.
   * @param {string} componentName - The name of the component
   */
  startComponentRender(componentName) {
    this.metrics.push({
      type: 'render',
      name: componentName,
      startTime: Date.now(),
      timestamp: Date.now(),
    });
  }
  /**
   * Records the end of a component render.
   * @param {string} componentName - The name of the component
   */
  endComponentRender(componentName) {
    const startMetric = this.metrics.find(
      m => m.type === 'render' && m.name === componentName && !m.duration
    );
    if (startMetric) {
      startMetric.duration = Date.now() - startMetric.startTime;
      delete startMetric.startTime;
    }
  }
  /**
   * Tracks the memory usage of the application.
   */
  trackMemoryUsage() {
    if (window.performance && window.performance.memory) {
      this.metrics.push({
        type: 'memory',
        value: window.performance.memory.usedJSHeapSize,
        timestamp: Date.now(),
      });
    }
  }
  /**
   * Gets the performance metrics.
   * @returns {Array<Object>} The performance metrics
   */
  getMetrics() {
    return this.metrics;
  }
  /**
   * Clears the performance metrics.
   */
  clearMetrics() {
    this.metrics = [];
  }
}
exports.performanceMonitor = PerformanceMonitor.getInstance();
exports.performanceService = {
  trackMetric: (name, value) => {
    // Implementation
  },
  measureRender: (componentName, duration) => {
    // Implementation
  },
  // ... other methods
};
