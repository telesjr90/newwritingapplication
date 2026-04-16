"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ErrorTracker } from '../../utils/ErrorTracker';

describe('Error Tracking', () => {
  let errorTracker;
  const originalConsoleError = console.error;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    errorTracker = new ErrorTracker();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    console.error = originalConsoleError;
  });

  it('should track errors', () => {
    const error = new Error('Test error');
    errorTracker.trackError(error);

    const errors = errorTracker.getErrors();
    expect(errors).toHaveLength(1);
    expect(errors[0]).toEqual(expect.objectContaining({
      message: 'Test error',
      timestamp: expect.any(Number)
    }));
  });

  it('should handle error groups', () => {
    const error1 = new Error('API error');
    const error2 = new Error('API error');
    const error3 = new Error('Different error');

    errorTracker.trackError(error1, 'api');
    errorTracker.trackError(error2, 'api');
    errorTracker.trackError(error3, 'other');

    const apiErrors = errorTracker.getErrorsByGroup('api');
    expect(apiErrors).toHaveLength(2);

    const otherErrors = errorTracker.getErrorsByGroup('other');
    expect(otherErrors).toHaveLength(1);
  });

  it('should clear errors', () => {
    errorTracker.trackError(new Error('Test error'));
    errorTracker.clearErrors();

    const errors = errorTracker.getErrors();
    expect(errors).toHaveLength(0);
  });
});
