export const testConfig = {
  api: {
    baseUrl: 'http://localhost:3000',
    timeout: 5000,
    mockDelay: 100,
  },
  auth: {
    mockUser: {
      id: 'test-user-1',
      email: 'test@example.com',
      name: 'Test User',
    },
    mockToken: 'mock-jwt-token',
  },
  narrative: {
    maxCharacters: 10,
    maxPlotPoints: 20,
    defaultSceneName: 'Scene 1',
  },
  performance: {
    sampleRate: 1,
    thresholds: {
      apiLatency: 100,
      renderTime: 50,
      memoryUsage: 1000000,
    },
  },
};
