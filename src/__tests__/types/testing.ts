import type { RenderOptions, RenderResult } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event/dist/types/setup/setup';
import type { ReactNode } from 'react';

// Core render types
export interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  route?: string;
  initialState?: Record<string, unknown>;
  wrapper?: React.ComponentType<{ children: ReactNode }>;
}

export interface CustomRenderResult extends RenderResult {
  user: UserEvent;
}

// Integration test types
export interface IntegrationTestOptions extends CustomRenderOptions {
  initialRoute?: string;
  mockApis?: boolean;
  mockAuth?: boolean;
}

// UI test types
export interface UITestOptions extends CustomRenderOptions {
  mockBrowserApis?: boolean;
  mockWindowFunctions?: boolean;
}

// Common test types
export interface TestWrapperProps {
  children: ReactNode;
}

export interface MockOptions {
  status?: number;
  delay?: number;
  headers?: Record<string, string>;
}

export interface AsyncMockOptions extends MockOptions {
  shouldReject?: boolean;
  errorMessage?: string;
}

// Helper type for mocked components
export type MockComponent = React.FC<{
  children?: ReactNode;
  [key: string]: any;
}> & {
  displayName: string;
};
