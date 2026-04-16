import {
  render as rtlRender,
  renderHook as rtlRenderHook,
  screen,
  within,
  type RenderHookOptions,
  type RenderHookResult,
  type RenderOptions,
  type RenderResult,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { UserEvent } from '@testing-library/user-event/dist/types/setup/setup';
import type { JSXElementConstructor, ReactElement } from 'react';
import React from 'react';
import { expect, vi, type MockInstance } from 'vitest';

// Add custom matchers
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidBeliefSystem(): R;
      toHaveValidMetadata(): R;
    }
  }
}

expect.extend({
  toBeValidBeliefSystem(received) {
    const pass =
      received &&
      typeof received === 'object' &&
      'hierarchy' in received &&
      'networks' in received &&
      'conflicts' in received;

    return {
      pass,
      message: () => `expected ${received} to be a valid belief system`,
    };
  },
  toHaveValidMetadata(received) {
    const pass =
      received &&
      typeof received === 'object' &&
      'confidence' in received &&
      'analysisTime' in received;

    return {
      pass,
      message: () => `expected ${received} to have valid metadata`,
    };
  },
});

// Types
interface WrapperProps {
  children: React.ReactNode;
}

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  route?: string;
}

interface CustomRenderResult extends RenderResult {
  user: UserEvent;
}

type MockedFunction<T extends (...args: any[]) => any> = MockInstance<
  Parameters<T>,
  ReturnType<T>
> & {
  [K in keyof T]: T[K];
};

// Wrapper component for testing
function Wrapper({ children }: WrapperProps): ReactElement {
  return React.createElement(
    'div',
    { 'data-testid': 'test-wrapper' },
    children
  );
}

// Core render functions
function customRender(
  ui: ReactElement<any, JSXElementConstructor<any>>,
  options?: CustomRenderOptions
): CustomRenderResult {
  const { route, ...renderOptions } = options || {};
  return {
    ...rtlRender(ui, { wrapper: Wrapper, ...renderOptions }),
    user: userEvent.setup(),
  };
}

function customRenderHook<Result, Props>(
  render: (initialProps: Props) => Result,
  options?: Omit<RenderHookOptions<Props>, 'wrapper'>
): RenderHookResult<Result, Props> {
  return rtlRenderHook(render, { wrapper: Wrapper, ...options });
}

// Test helper functions
const createTestId = (...parts: string[]): string => parts.join('-');

const findByTestId = async (
  testId: string,
  container?: HTMLElement
): Promise<HTMLElement> => {
  const context = container || document.body;
  return within(context).findByTestId(testId);
};

const queryByTestId = (
  testId: string,
  container?: HTMLElement
): HTMLElement | null => {
  const context = container || document.body;
  return within(context).queryByTestId(testId);
};

const getByTestId = (testId: string, container?: HTMLElement): HTMLElement => {
  const context = container || document.body;
  return within(context).getByTestId(testId);
};

const setupUserEvent = (): UserEvent =>
  userEvent.setup({
    advanceTimers: vi.advanceTimersByTime,
  });

const waitForLoadingToFinish = async (): Promise<null> => {
  try {
    await screen.findByTestId('loader');
    return null;
  } catch (error) {
    // If loader is not found, loading is finished
    return null;
  }
};

function createMock<T extends (...args: any[]) => any>(): MockedFunction<T> {
  return vi.fn() as unknown as MockedFunction<T>;
}

function createAsyncMock<
  T extends (...args: any[]) => Promise<any>
>(): MockedFunction<T> {
  return vi
    .fn()
    .mockImplementation((...args) =>
      Promise.resolve()
    ) as unknown as MockedFunction<T>;
}

// Async utilities
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const waitForNextTick = () => new Promise(resolve => setTimeout(resolve, 0));
const waitForPromises = () => new Promise(resolve => setImmediate(resolve));
const waitForResponse = async <T>(response: Response): Promise<T> => {
  expect(response.ok).toBe(true);
  return response.json();
};

// Mock creation utilities
const createJsonHeaders = () => ({ 'Content-Type': 'application/json' });
const createMockD3Event = (type: string, detail: any = {}) =>
  new CustomEvent(type, { detail });
const createMockErrorResponse = (
  status = 500,
  message = 'Internal Server Error'
) => new Response(JSON.stringify({ message }), { status });
const createMockEvent = (type: string, detail: any = {}) =>
  new CustomEvent(type, { detail });
const createMockKeyboardEvent = (key: string, code: string) =>
  new KeyboardEvent('keydown', { key, code });
const createMockResponse = <T>(data: T) =>
  new Response(JSON.stringify(data), {
    status: 200,
    headers: createJsonHeaders(),
  });

// Export everything
export {
  screen,
  within,

  // Core render functions
  customRender as render,
  customRenderHook as renderHook,

  // Test helper functions
  createTestId,
  findByTestId,
  getByTestId,
  queryByTestId,
  setupUserEvent,
  waitForLoadingToFinish,

  // Mock functions
  createMock,
  createAsyncMock,

  // Async utilities
  delay,
  waitForNextTick,
  waitForPromises,
  waitForResponse,

  // Mock creation utilities
  createJsonHeaders,
  createMockD3Event,
  createMockErrorResponse,
  createMockEvent,
  createMockKeyboardEvent,
  createMockResponse,
};
// Export types
export type {
  CustomRenderOptions,
  CustomRenderResult,
  MockedFunction,
  WrapperProps,
};
