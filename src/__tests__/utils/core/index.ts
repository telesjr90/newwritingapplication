// Export core test utilities
export {
  createJsonHeaders,
  createMockD3Event,
  createMockErrorResponse,
  createMockEvent,
  createMockFn,
  createMockKeyboardEvent,
  createMockResponse,
  createTestId,
  delay,
  handleRequest,
  mockComponentProps,
  mockConsoleError,
  mockMatchMedia,
  mockPerformanceAPI,
  render,
  waitForNextTick,
  waitForPromises,
  waitForResponse,
} from './core';
// Export test utilities with explicit naming to avoid conflicts
export {
  createAsyncMock,
  createMock,
  createTestId as createUITestId,
  findByTestId,
  getByTestId,
  queryByTestId,
  render as renderUI,
  renderHook,
  setupUserEvent,
  waitForLoadingToFinish,
} from './test-utils';
// Re-export types
export type { MockedFunction } from './test-utils';
// Export test utilities with explicit naming
export {
  createTestId as createCoreTestId,
  render as renderCore,
} from './testUtils';
