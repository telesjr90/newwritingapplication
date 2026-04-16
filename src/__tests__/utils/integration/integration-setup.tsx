import React, { JSXElementConstructor } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { CustomRenderOptions } from '../../types/testing';
import { render } from '../test-utils';

// Integration test wrapper with all providers
interface IntegrationWrapperProps {
  children: React.ReactNode;
  initialRoute?: string;
  initialState?: Record<string, any>;
}

export const IntegrationWrapper: React.FC<IntegrationWrapperProps> = ({
  children,
  initialRoute = '/',
  initialState = {},
}) => {
  return (
    <MemoryRouter initialEntries={[initialRoute]}>{children}</MemoryRouter>
  );
};

// Integration test render function
export function renderWithProviders(
  ui: React.ReactElement<any, JSXElementConstructor<any>>,
  options: Omit<CustomRenderOptions, 'wrapper'> = {}
) {
  return render(ui, {
    wrapper: IntegrationWrapper,
    ...options,
  });
}
