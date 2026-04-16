import { render as rtlRender } from '@testing-library/react';
import { theme } from './theme';

// Custom render function that includes providers
const render = (ui: React.ReactElement, options = {}) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <ThemeProvider theme={theme}>{children}</ThemeProvider>
  );

  return rtlRender(ui, { wrapper: Wrapper, ...options });
};

// Re-export everything
export * from '@testing-library/react';

// Override render method
export { render };

// Add custom matchers
expect.extend({
  toHaveStyle(received, style) {
    const hasStyle = Object.entries(style).every(
      ([key, value]) => received.style[key] === value
    );
    return {
      pass: hasStyle,
      message: () =>
        `expected ${received} to have style ${JSON.stringify(style)}`,
    };
  },
  toBeDisabled(received) {
    const isDisabled = received.disabled === true;
    return {
      pass: isDisabled,
      message: () => `expected ${received} to be disabled`,
    };
  },
  toBeChecked(received) {
    const isChecked = received.checked === true;
    return {
      pass: isChecked,
      message: () => `expected ${received} to be checked`,
    };
  },
  toHaveValue(received, value) {
    const hasValue = received.value === value;
    return {
      pass: hasValue,
      message: () => `expected ${received} to have value ${value}`,
    };
  },
});

// Add custom queries
const customQueries = {
  getByPlaceholderText: (container: HTMLElement, text: string) =>
    container.querySelector(`[placeholder="${text}"]`),
  getAllByRole: (container: HTMLElement, role: string) =>
    Array.from(container.querySelectorAll(`[role="${role}"]`)),
  getAllByLabelText: (container: HTMLElement, label: string) =>
    Array.from(container.querySelectorAll(`[aria-label="${label}"]`)),
  getAllByTestId: (container: HTMLElement, testId: string) =>
    Array.from(container.querySelectorAll(`[data-testid="${testId}"]`)),
};

export { customQueries };

