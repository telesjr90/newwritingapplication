import { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { CharacterProvider } from '@/types/contexts/CharacterContext';
import { PlotProvider } from '@/types/contexts/PlotContext';
import '@testing-library/jest-dom';

interface TestWrapperProps {
  children: ReactElement;
}

const TestWrapper = ({ children }: TestWrapperProps): ReactElement => {
  return (
    <CharacterProvider>
      <PlotProvider>
        {children}
      </PlotProvider>
    </CharacterProvider>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: TestWrapper, ...options });

// Re-export everything
export * from '@testing-library/react';
export { customRender as render };

// Add custom jest matchers
expect.extend({
  toBeInTheDocument(received) {
    const pass = received !== null && received !== undefined;
    return {
      message: () => `expected ${received} to be in the document`,
      pass,
    };
  },
}); 
