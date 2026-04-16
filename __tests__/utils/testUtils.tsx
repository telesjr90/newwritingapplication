import { ThemeProvider } from '@emotion/react';
import { render, RenderOptions } from '@testing-library/react';
import React, { ReactElement } from 'react';
import { theme } from '../../theme';

// Create wrapper with providers
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <ThemeProvider theme={theme}>
      {children}
    </ThemeProvider>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

// Mock components
export const createMockComponent = (displayName: string) => {
  const MockComponent = ({ children, ...props }: any) => (
    <div data-testid={`mock-${displayName.toLowerCase()}`} {...props}>
      {children}
    </div>
  );
  MockComponent.displayName = displayName;
  return MockComponent;
};

// Test ID helper
export const createTestId = (base: string, suffix?: string) =>
  suffix ? `${base}-${suffix}` : base;

// Mock observers
export const mockResizeObserver = () => {
  const mock = jest.fn();
  window.ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: mock,
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  }));
  return mock;
};

export const mockIntersectionObserver = () => {
  const mock = jest.fn();
  window.IntersectionObserver = jest.fn().mockImplementation(() => ({
    observe: mock,
    unobserve: jest.fn(),
    disconnect: jest.fn(),
    takeRecords: jest.fn(),
  }));
  return mock;
};

// Mock emotion theme
jest.mock('@emotion/react', () => ({
  ...jest.requireActual('@emotion/react'),
  useTheme: () => theme,
}));

// Re-export everything
export * from '@testing-library/react';
export { customRender as render };

