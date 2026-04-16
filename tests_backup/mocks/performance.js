const performanceMonitor = {
  metrics: [],
  measureApiCall: jest.fn(async (name, apiCall) => {
    try {
      const result = await apiCall();
      return result;
    } catch (error) {
      throw error;
    }
  }),
  startComponentRender: jest.fn(),
  endComponentRender: jest.fn(),
  trackMemoryUsage: jest.fn(),
  getMetrics: jest.fn(() => []),
  clearMetrics: jest.fn(),
};

export default performanceMonitor;
