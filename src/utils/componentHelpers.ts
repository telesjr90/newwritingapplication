import { CircularProgress } from '@mui/material';
import React from 'react';

interface MockComponentProps {
  displayName: string;
  [key: string]: unknown;
}

export const createMockComponent = (displayName: string): React.FC<MockComponentProps> => {
  const mockComponent = ({ children, ...props }: MockComponentProps): JSX.Element => {
    return React.createElement(
      'div',
      {
        'data-testid': `mock-${displayName.toLowerCase()}`,
        ...props,
      },
      children
    );
  };
  mockComponent.displayName = displayName;
  return mockComponent;
};

export const mockComponent = (path: string, displayName: string): React.FC<MockComponentProps> => {
  const mockComp = createMockComponent(displayName);
  jest.mock(path, () => mockComp);
  return mockComp;
};

export const createTestId = (componentName: string, suffix?: string): string => {
  return `${componentName}${suffix ? `-${suffix}` : ''}`;
};

export const mockResizeObserver = (): jest.Mock => {
  const mock = jest.fn();
  window.ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  }));
  return mock;
};

export const mockIntersectionObserver = (): jest.Mock => {
  const mock = jest.fn();
  window.IntersectionObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
    root: null,
    rootMargin: '',
    thresholds: [],
  }));
  return mock;
};

export interface WithLoadingProps {
  loading?: boolean;
  error?: string | null;
}

export function withLoading<P extends WithLoadingProps>(
  WrappedComponent: React.ComponentType<P>
): React.FC<P> {
  const WithLoadingComponent = (props: P): JSX.Element => {
    const { loading = false, error = null, ...rest } = props;

    if (loading) {
      return React.createElement(
        'div',
        { 'data-testid': 'loading' },
        React.createElement(CircularProgress)
      );
    }

    if (error) {
      return React.createElement('div', { 'data-testid': 'error' }, error);
    }

    return React.createElement(WrappedComponent, rest as P);
  };

  WithLoadingComponent.displayName = `WithLoading(${
    WrappedComponent.displayName || WrappedComponent.name
  })`;
  return WithLoadingComponent;
}
