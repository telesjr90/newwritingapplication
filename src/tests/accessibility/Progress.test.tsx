import React from 'react';
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Progress } from '../../components/design-system/Progress';

expect.extend(toHaveNoViolations);

describe('Progress Component Accessibility Tests', () => {
  it('meets WCAG guidelines', async () => {
    const { container } = render(
      <Progress
        variant="linear"
        value={75}
        showValue
        label="Download Progress"
      />
    );
    
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('has correct ARIA attributes for screen readers', () => {
    const { getByRole } = render(
      <Progress
        variant="linear"
        value={75}
        showValue
        label="Download Progress"
      />
    );

    const progressbar = getByRole('progressbar');
    expect(progressbar).toHaveAttribute('aria-valuenow', '75');
    expect(progressbar).toHaveAttribute('aria-valuemin', '0');
    expect(progressbar).toHaveAttribute('aria-valuemax', '100');
    expect(progressbar).toHaveAttribute('aria-valuetext', '75%');
    expect(progressbar).toHaveAttribute('aria-label', 'Download Progress');
  });

  it('maintains focus management', () => {
    const { getByRole } = render(
      <>
        <button>Previous</button>
        <Progress
          variant="linear"
          value={75}
          showValue
          label="Download Progress"
        />
        <button>Next</button>
      </>
    );

    const buttons = document.querySelectorAll('button');
    buttons[0].focus();
    expect(document.activeElement).toBe(buttons[0]);
    
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab' })
    );
    expect(document.activeElement).toBe(buttons[1]);
  });

  it('supports keyboard controls for interactive elements', () => {
    const { getByRole } = render(
      <Progress
        variant="linear"
        value={75}
        showValue
        label="Download Progress"
        interactive
      />
    );

    const control = getByRole('slider');
    expect(control).toHaveAttribute('tabIndex', '0');
    expect(control).toHaveAttribute('aria-label', 'Download Progress');
  });

  it('has sufficient color contrast', () => {
    const { container } = render(
      <Progress
        variant="linear"
        value={75}
        showValue
        label="Download Progress"
        status="success"
      />
    );

    // Check background color contrast
    const progressBar = container.querySelector('.progress-bar');
    const computedStyle = window.getComputedStyle(progressBar as Element);
    const backgroundColor = computedStyle.backgroundColor;
    const textColor = computedStyle.color;

    // Using WCAG contrast ratio calculation
    expect(getContrastRatio(backgroundColor, textColor)).toBeGreaterThanOrEqual(4.5);
  });

  it('provides alternative text for visual indicators', () => {
    const { getByText } = render(
      <Progress
        variant="circular"
        value={75}
        showValue
        label="Download Progress"
        status="error"
      />
    );

    expect(getByText('75%')).toBeInTheDocument();
    expect(getByText('Download Progress')).toBeInTheDocument();
  });

  it('maintains semantic HTML structure', () => {
    const { container } = render(
      <Progress
        variant="steps"
        value={3}
        total={5}
        showValue
        label="Progress Steps"
      />
    );

    // Check for proper HTML5 semantic elements
    expect(container.querySelector('section')).toBeTruthy();
    expect(container.querySelector('header')).toBeTruthy();
    expect(container.querySelector('[role="progressbar"]')).toBeTruthy();
  });
});

// Helper function to calculate WCAG contrast ratio
function getContrastRatio(color1: string, color2: string): number {
  const getLuminance = (r: number, g: number, b: number) => {
    const [rs, gs, bs] = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928
        ? c / 12.92
        : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };

  const getRGB = (color: string) => {
    const hex = color.replace('#', '');
    return {
      r: parseInt(hex.substr(0, 2), 16),
      g: parseInt(hex.substr(2, 2), 16),
      b: parseInt(hex.substr(4, 2), 16),
    };
  };

  const color1RGB = getRGB(color1);
  const color2RGB = getRGB(color2);

  const l1 = getLuminance(color1RGB.r, color1RGB.g, color1RGB.b);
  const l2 = getLuminance(color2RGB.r, color2RGB.g, color2RGB.b);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
} 