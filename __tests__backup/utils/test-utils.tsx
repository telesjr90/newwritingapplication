import { ThemeProvider } from '@/contexts/ThemeContext';
import { render, RenderOptions } from '@testing-library/react';
import { ReactElement } from 'react';
import { RecoilRoot } from 'recoil';

const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <RecoilRoot>
      <ThemeProvider>{children}</ThemeProvider>
    </RecoilRoot>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

export * from '@testing-library/react';
export { customRender as render };
