import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { errorTracker } from '../core/monitoring/errorTracking';
import type { ErrorInfo } from 'react';

describe('Error Tracking', () => {
  beforeEach(() => {
    errorTracker.clearErrors();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('tracks basic errors', () => {
    const error = new Error('Test error');
    errorTracker.trackError(error);
    const errors = errorTracker.getErrors();
    expect(errors).toHaveLength(1);
    expect(errors[0].message).toBe('Test error');
    expect(errors[0].stack).toBeDefined();
  });

  it('tracks errors with React error info', () => {
    const error = new Error('Component error');
    const errorInfo: ErrorInfo = {
      componentStack: '\n    at Component\n    at div\n    at App'
    };
    errorTracker.trackError(error, errorInfo);
    const errors = errorTracker.getErrors();
    expect(errors[0].message).toBe('Component error');
    expect(errors[0].componentStack).toBe(errorInfo.componentStack);
  });

  it('tracks errors with metadata', () => {
    const error = new Error('Custom error');
    const metadata = {
      component: 'TestComponent',
      severity: 'high',
      userId: '123'
    };
    errorTracker.trackError(error, undefined, metadata);
    const errors = errorTracker.getErrors();
    expect(errors[0].metadata).toEqual(metadata);
  });

  it('limits the number of stored errors', () => {
    for (let i = 0; i < 150; i++) {
      errorTracker.trackError(new Error(`Error ${i}`));
    }
    expect(errorTracker.getErrors()).toHaveLength(100); // Default limit
    // Most recent error should be first
    expect(errorTracker.getErrors()[0].message).toBe('Error 149');
  });

  it('clears errors correctly', () => {
    errorTracker.trackError(new Error('Test error'));
    errorTracker.clearErrors();
    expect(errorTracker.getErrors()).toHaveLength(0);
  });

  it('provides error count', () => {
    errorTracker.trackError(new Error('Error 1'));
    errorTracker.trackError(new Error('Error 2'));
    expect(errorTracker.getErrorCount()).toBe(2);
  });

  it('includes default tags', () => {
    const error = new Error('Test error');
    errorTracker.trackError(error);
    const errors = errorTracker.getErrors();
    expect(errors[0].tags).toEqual({
      environment: expect.any(String),
      version: expect.any(String)
    });
  });

  it('allows setting custom tags', () => {
    errorTracker.setTag('release', '1.0.0');
    const error = new Error('Test error');
    errorTracker.trackError(error);
    const errors = errorTracker.getErrors();
    expect(errors[0].tags?.release).toBe('1.0.0');
  });
}); 