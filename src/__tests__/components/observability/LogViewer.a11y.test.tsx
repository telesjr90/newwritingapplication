import { fireEvent, render } from '../core/test-utils';
import React from 'react';
;
import { axe, toHaveNoViolations } from 'jest-axe';
import userEvent from '../core/test-utils';
import { LogViewer } from '../../../components/observability/LogViewer';
import { LogTrendChart } from '../../../components/observability/LogTrendChart';
import { logging, LogLevel } from '../../../services/logging';

expect.extend(toHaveNoViolations);

describe('LogViewer Accessibility', () => {
  it('should have no accessibility violations', async () => {
    const { container } = render(
      <div>
        <LogViewer />
        <LogTrendChart logs={[]} timeRange="1h" />
      </div>
    );
    
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have proper focus management', async () => {
    const { getByRole } = render(<LogViewer />);
    
    const levelSelect = getByRole('combobox', { name: /level/i });
    const searchInput = getByRole('searchbox', { name: /search logs/i });
    
    expect(document.body).toHaveFocusWithin();
    levelSelect.focus();
    expect(levelSelect).toHaveFocus();
    searchInput.focus();
    expect(searchInput).toHaveFocus();
  });

  it('should have proper ARIA labels', () => {
    const { getAllByRole } = render(<LogViewer />);
    
    const buttons = getAllByRole('button');
    buttons.forEach(button => {
      expect(button).toHaveAccessibleName();
    });
  });

  it('should handle keyboard navigation', () => {
    const { getByRole, getAllByRole } = render(<LogViewer />);
    
    const logEntries = getAllByRole('listitem');
    logEntries[0].focus();
    
    // Simulate keyboard navigation
    fireEvent.keyDown(logEntries[0], { key: 'ArrowDown' });
    expect(logEntries[1]).toHaveFocus();
  });

  describe('Keyboard Navigation', () => {
    it('should support tab navigation through all interactive elements', async () => {
      const { container } = render(<LogViewer />);
      const user = userEvent.setup();
      
      const interactiveElements = container.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );

      for (const element of Array.from(interactiveElements)) {
        await user.tab();
        expect(element).toHaveFocus();
      }
    });

    it('should support arrow key navigation in log list', async () => {
      const { getAllByRole } = render(<LogViewer />);
      const user = userEvent.setup();
      
      const logEntries = getAllByRole('listitem');
      logEntries[0].focus();

      await user.keyboard('[ArrowDown]');
      expect(logEntries[1]).toHaveFocus();

      await user.keyboard('[ArrowUp]');
      expect(logEntries[0]).toHaveFocus();

      await user.keyboard('[End]');
      expect(logEntries[logEntries.length - 1]).toHaveFocus();

      await user.keyboard('[Home]');
      expect(logEntries[0]).toHaveFocus();
    });
  });

  describe('Screen Reader Support', () => {
    it('should have proper ARIA live regions for dynamic content', () => {
      const { container } = render(<LogViewer />);
      
      const liveRegions = container.querySelectorAll('[aria-live]');
      expect(liveRegions).toHaveLength(2); // One for errors, one for updates
    });

    it('should announce filter changes', async () => {
      const { getByRole } = render(<LogViewer />);
      const user = userEvent.setup();
      
      const levelSelect = getByRole('combobox', { name: /level/i });
      await user.selectOptions(levelSelect, LogLevel.ERROR);
      
      const announcement = document.querySelector('[aria-live="polite"]');
      expect(announcement).toHaveTextContent(/filtered to show error logs/i);
    });
  });

  describe('High Contrast Mode', () => {
    beforeEach(() => {
      // Simulate high contrast mode
      document.documentElement.setAttribute('data-high-contrast', 'true');
    });

    afterEach(() => {
      document.documentElement.removeAttribute('data-high-contrast');
    });

    it('should maintain sufficient contrast in high contrast mode', async () => {
      const { container } = render(<LogViewer />);
      const results = await axe(container, {
        rules: {
          'color-contrast': { enabled: true }
        }
      });
      expect(results).toHaveNoViolations();
    });
  });

  describe('Reduced Motion', () => {
    beforeEach(() => {
      // Simulate reduced motion preference
      window.matchMedia = jest.fn().mockImplementation(query => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn()
      }));
    });

    it('should respect reduced motion preferences', () => {
      const { container } = render(<LogViewer />);
      const animatedElements = container.querySelectorAll('.animated');
      
      animatedElements.forEach(element => {
        const styles = window.getComputedStyle(element);
        expect(styles.animation).toBe('none');
        expect(styles.transition).toBe('none');
      });
    });
  });

  describe('Touch Targets', () => {
    it('should have sufficiently sized touch targets', () => {
      const { container } = render(<LogViewer />);
      const interactiveElements = container.querySelectorAll('button, select, a');
      
      interactiveElements.forEach(element => {
        const rect = element.getBoundingClientRect();
        const minSize = 44; // WCAG 2.5.5 Target Size (Enhanced)
        expect(rect.width >= minSize || rect.height >= minSize).toBe(true);
      });
    });
  });

  describe('Form Controls', () => {
    it('should have associated labels for all form controls', () => {
      const { container } = render(<LogViewer />);
      const formControls = container.querySelectorAll('input, select, textarea');
      
      formControls.forEach(control => {
        expect(control).toHaveAccessibleName();
      });
    });

    it('should indicate required fields', () => {
      const { container } = render(<LogViewer />);
      const requiredFields = container.querySelectorAll('[aria-required="true"]');
      
      requiredFields.forEach(field => {
        expect(field).toHaveAttribute('aria-required', 'true');
        expect(field).toHaveAccessibleDescription(/required/i);
      });
    });
  });
}); 