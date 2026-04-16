import {
  queries,
  RenderOptions as RTLRenderOptions,
  RenderResult,
  Screen,
} from '@testing-library/react';
import { UserEvent } from '@testing-library/user-event';

// Extend RenderOptions to include custom wrapper options
export interface CustomRenderOptions extends Omit<RTLRenderOptions, 'wrapper'> {
  wrapper?: React.ComponentType<{ children: React.ReactNode }>;
  route?: string;
  initialState?: Record<string, any>;
}

// Custom render result type
export interface CustomRenderResult extends RenderResult {
  user: UserEvent;
}

// Query variants
export type QueryVariant =
  | 'get'
  | 'getAll'
  | 'find'
  | 'findAll'
  | 'query'
  | 'queryAll';

// Define shared matcher types
interface DOMMatchers<R> {
  toBeInTheDocument(): R;
  toHaveTextContent(text: string | RegExp): R;
  toBeVisible(): R;
  toBeDisabled(): R;
  toHaveAttribute(attr: string, value?: string): R;
  toHaveClass(className: string): R;
  toHaveFocus(): R;
  toBeEmpty(): R;
}

// Custom matchers for our application
interface CustomAppMatchers<R> {
  toBeValidBeliefSystem(): R;
  toHaveValidMetadata(): R;
}

// Extend Jest matchers
declare global {
  namespace jest {
    interface Matchers<R> extends DOMMatchers<R>, CustomAppMatchers<R> {}
  }
}

// Extend Vitest matchers
declare global {
  namespace Vi {
    interface JestAssertion
      extends DOMMatchers<unknown>,
        CustomAppMatchers<unknown> {}
  }
}

// Re-export common types
export type { RenderHookResult } from '@testing-library/react';
export type { Screen, UserEvent };
export type { queries };
