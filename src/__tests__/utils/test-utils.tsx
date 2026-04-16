import { configureStore } from '@reduxjs/toolkit';
import { render as rtlRender } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { PropsWithChildren } from 'react';
import { Provider } from 'react-redux';
import { rootReducer } from '../../store/rootReducer';

// Custom render function with Redux store
export function render(
  ui: React.ReactElement,
  {
    preloadedState = {},
    store = configureStore({
      reducer: rootReducer,
      preloadedState,
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
          serializableCheck: false,
        }),
    }),
    ...renderOptions
  } = {}
) {
  function Wrapper({ children }: PropsWithChildren<{}>): JSX.Element {
    return <Provider store={store}>{children}</Provider>;
  }

  return {
    store,
    user: userEvent.setup(),
    ...rtlRender(ui, { wrapper: Wrapper, ...renderOptions }),
  };
}

// Test data generators
export const generateTestId = (component: string, element: string) =>
  `${component}-${element}`;

export const mockApiResponse = <T,>(data: T, status = 200) => {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  });
};

export const mockApiError = (status = 500, message = 'Internal Server Error') => {
  return Promise.reject({
    ok: false,
    status,
    statusText: message,
  });
};

// Common test data
export const mockTextAnalysis = {
  text: 'Sample text for analysis',
  metrics: {
    readability: 80,
    sentiment: 0.6,
    complexity: 0.4,
  },
  entities: [
    { name: 'Character1', type: 'PERSON' },
    { name: 'Location1', type: 'LOCATION' },
  ],
};

// Common test actions
export const waitForLoadingToFinish = async () => {
  return new Promise((resolve) => setTimeout(resolve, 0));
};

// Re-export everything from RTL and user-event
export * from '@testing-library/react';
export { userEvent };

