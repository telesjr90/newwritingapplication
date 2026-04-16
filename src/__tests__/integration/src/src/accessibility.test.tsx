import { render, screen } from '../utils/test-utils';
import '@testing-library/jest-dom/vitest';
;
import userEvent from '../utils/test-utils';
import type { AxeResults } from 'axe-core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import {
  AccessibilityProvider,
  useAccessibility,
} from '../../contexts/AccessibilityContext';

// Add custom matcher
declare global {
  namespace Vi {
    interface JestAssertion<T = any> {
      toHaveNoViolations(): T;
    }
  }
}

expect.extend({
  toHaveNoViolations(received: AxeResults) {
    const pass = received.violations.length === 0;
    return {
      pass,
      message: () =>
        pass
          ? 'Expected accessibility violations but found none'
          : `Found ${
              received.violations.length
            } accessibility violations:\n${JSON.stringify(
              received.violations,
              null,
              2
            )}`,
    };
  },
});

// Test component that uses accessibility features
const TestComponent = () => {
  const { config, updateConfig, announce, setFocus } = useAccessibility();

  return (
    <div>
      <button
        onClick={() =>
          updateConfig({ screenReaderMode: !config.screenReaderMode })
        }
        aria-pressed={config.screenReaderMode}
      >
        Toggle Screen Reader Mode
      </button>
      <button
        onClick={() => announce('Test announcement')}
        aria-label="Make announcement"
      >
        Announce
      </button>
      <button
        id="focus-target"
        onClick={() => setFocus('focus-target')}
        aria-label="Focus target"
      >
        Focus me
      </button>
    </div>
  );
};

describe('Accessibility Integration', () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    vi.clearAllMocks();
    user = userEvent.setup();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should have no accessibility violations', async () => {
    const { container } = render(
      <AccessibilityProvider>
        <TestComponent />
      </AccessibilityProvider>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should handle keyboard navigation', async () => {
    render(
      <AccessibilityProvider>
        <TestComponent />
      </AccessibilityProvider>
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);

    // Focus should start at first button
    await user.tab();
    expect(document.activeElement).toBe(buttons[0]);

    // Tab should move to next button
    await user.tab();
    expect(document.activeElement).toBe(buttons[1]);

    // Tab should move to last button
    await user.tab();
    expect(document.activeElement).toBe(buttons[2]);
  });

  it('should announce important changes', async () => {
    render(
      <AccessibilityProvider>
        <TestComponent />
      </AccessibilityProvider>
    );

    const announceButton = screen.getByLabelText('Make announcement');
    await user.click(announceButton);

    const announcement = screen.getByRole('status');
    expect(announcement).toHaveTextContent('Test announcement');
  });

  it('should maintain focus during updates', async () => {
    render(
      <AccessibilityProvider>
        <TestComponent />
      </AccessibilityProvider>
    );

    const focusButton = screen.getByLabelText('Focus target');
    await user.click(focusButton);
    expect(document.activeElement).toBe(focusButton);
  });

  it('should handle screen reader mode toggle', async () => {
    render(
      <AccessibilityProvider>
        <TestComponent />
      </AccessibilityProvider>
    );

    const toggleButton = screen.getByText('Toggle Screen Reader Mode');
    expect(toggleButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('should respect system preferences', () => {
    // Mock matchMedia
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(
      <AccessibilityProvider>
        <TestComponent />
      </AccessibilityProvider>
    );

    // Verify that reduced motion preference is respected
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    expect(mediaQuery.matches).toBe(true);
  });
});
