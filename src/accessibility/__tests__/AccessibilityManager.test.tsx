import { AccessibilityManager } from '../AccessibilityManager';

describe('AccessibilityManager', () => {
  let manager: AccessibilityManager;
  let matchMediaMock: jest.Mock;

  beforeEach(() => {
    // Clear DOM
    document.head.innerHTML = '';
    document.documentElement.removeAttribute('data-high-contrast');

    // Mock matchMedia
    matchMediaMock = jest.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));
    window.matchMedia = matchMediaMock;

    // Get manager instance
    manager = AccessibilityManager.getInstance();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('High Contrast Mode', () => {
    it('should initialize with high contrast mode disabled by default', () => {
      expect(manager.isHighContrastEnabled()).toBe(false);
      expect(document.documentElement.hasAttribute('data-high-contrast')).toBe(
        false
      );
    });

    it('should enable high contrast mode', () => {
      manager.enableHighContrastMode();
      expect(manager.isHighContrastEnabled()).toBe(true);
      expect(document.documentElement.getAttribute('data-high-contrast')).toBe(
        'true'
      );
      expect(document.getElementById('high-contrast-theme')).toBeTruthy();
    });

    it('should disable high contrast mode', () => {
      manager.enableHighContrastMode();
      manager.disableHighContrastMode();
      expect(manager.isHighContrastEnabled()).toBe(false);
      expect(document.documentElement.hasAttribute('data-high-contrast')).toBe(
        false
      );
      expect(document.getElementById('high-contrast-theme')).toBeFalsy();
    });

    it('should apply custom high contrast theme', () => {
      const customTheme = {
        background: '#111111',
        foreground: '#eeeeee',
        accent: '#ff0000',
      };

      manager.setHighContrastTheme(customTheme);
      manager.enableHighContrastMode();

      const style = document.getElementById('high-contrast-theme');
      expect(style?.textContent).toContain('--background-color: #111111');
      expect(style?.textContent).toContain('--foreground-color: #eeeeee');
      expect(style?.textContent).toContain('--accent-color: #ff0000');
    });

    it('should check system preferences on initialization', () => {
      matchMediaMock.mockImplementation(query => ({
        matches: query === '(forced-colors: active)',
        media: query,
        addListener: jest.fn(),
        removeListener: jest.fn(),
      }));

      // Re-initialize manager to trigger system preference check
      manager = AccessibilityManager.getInstance();
      expect(manager.isHighContrastEnabled()).toBe(true);
    });

    it('should announce high contrast mode changes', () => {
      const announceSpy = jest.spyOn(manager as any, 'announce');

      manager.enableHighContrastMode();
      expect(announceSpy).toHaveBeenCalledWith(
        'High contrast mode enabled',
        'polite'
      );

      manager.disableHighContrastMode();
      expect(announceSpy).toHaveBeenCalledWith(
        'High contrast mode disabled',
        'polite'
      );
    });

    it('should update existing high contrast theme', () => {
      manager.enableHighContrastMode();
      const initialStyle = document.getElementById(
        'high-contrast-theme'
      )?.textContent;

      manager.setHighContrastTheme({ accent: '#00ff00' });
      const updatedStyle = document.getElementById(
        'high-contrast-theme'
      )?.textContent;

      expect(updatedStyle).not.toBe(initialStyle);
      expect(updatedStyle).toContain('--accent-color: #00ff00');
    });

    it('should not apply theme when high contrast is disabled', () => {
      manager.setHighContrastTheme({ background: '#222222' });
      expect(document.getElementById('high-contrast-theme')).toBeFalsy();
    });

    it('should handle multiple enable/disable calls gracefully', () => {
      manager.enableHighContrastMode();
      manager.enableHighContrastMode(); // Second call
      expect(document.querySelectorAll('#high-contrast-theme')).toHaveLength(1);

      manager.disableHighContrastMode();
      manager.disableHighContrastMode(); // Second call
      expect(document.getElementById('high-contrast-theme')).toBeFalsy();
    });

    it('should preserve custom theme when toggling high contrast mode', () => {
      const customTheme = {
        background: '#333333',
        foreground: '#ffffff',
      };

      manager.setHighContrastTheme(customTheme);
      manager.enableHighContrastMode();
      manager.disableHighContrastMode();
      manager.enableHighContrastMode();

      const style = document.getElementById('high-contrast-theme');
      expect(style?.textContent).toContain('--background-color: #333333');
      expect(style?.textContent).toContain('--foreground-color: #ffffff');
    });
  });
});
