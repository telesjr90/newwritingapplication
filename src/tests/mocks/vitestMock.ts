import type { jest } from '@jest/globals';

export const describe = global.describe;
export const it = global.it;
export const test = global.test;
export const expect = global.expect;
export const beforeEach = global.beforeEach;
export const afterEach = global.afterEach;
export const beforeAll = global.beforeAll;
export const afterAll = global.afterAll;

export const vi = {
  fn: jest.fn,
  spyOn: jest.spyOn,
  mock: jest.mock,
  unmock: jest.unmock,
  doMock: jest.doMock,
  dontMock: jest.dontMock,
  clearAllMocks: jest.clearAllMocks,
  resetAllMocks: jest.resetAllMocks,
  restoreAllMocks: jest.restoreAllMocks,
  useFakeTimers: () => {
    jest.useFakeTimers();
    return {
      setSystemTime: jest.setSystemTime,
      advanceTimersByTime: jest.advanceTimersByTime,
      advanceTimersToNextTimer: jest.advanceTimersToNextTimer,
      runAllTimers: jest.runAllTimers,
      runOnlyPendingTimers: jest.runOnlyPendingTimers,
      useRealTimers: jest.useRealTimers,
    };
  },
};
