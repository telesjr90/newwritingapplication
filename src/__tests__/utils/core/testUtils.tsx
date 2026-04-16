import { render as rtlRender } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { ErrorBoundary } from '../../components/common/ErrorBoundary';
import { LoadingProvider } from '../../contexts/LoadingContext';
import { theme } from '../../theme';

interface WrapperProps {
  children: React.ReactNode;
}

const AllTheProviders: React.FC<WrapperProps> = ({ children }) => {
  return (
    <ErrorBoundary>
      <ThemeProvider theme={theme}>
        <LoadingProvider>{children}</LoadingProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

const customRender = (ui: React.ReactElement, options = {}) =>
  rtlRender(ui, { wrapper: AllTheProviders, ...options });

// Re-export everything
export * from '@testing-library/react';
// Override render method
export { customRender as render, userEvent };
