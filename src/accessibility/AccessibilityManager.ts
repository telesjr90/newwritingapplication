import { FocusEvent, KeyboardEvent } from 'react';

interface FocusableElement extends HTMLElement {
  tabIndex: number;
  focus(): void;
  blur(): void;
}

interface AccessibilityConfig {
  ariaLabels: Record<string, string>;
  keyboardShortcuts: Record<string, string>;
  focusOrder: string[];
  announcements: Record<string, string>;
  highContrast: {
    enabled: boolean;
    theme: {
      background: string;
      foreground: string;
      accent: string;
      border: string;
    };
  };
}

export class AccessibilityManager {
  private static instance: AccessibilityManager;
  private config: AccessibilityConfig;
  private currentFocusIndex: number = -1;
  private lastFocusedElement: FocusableElement | null = null;
  private focusHistory: FocusableElement[] = [];

  private constructor() {
    this.config = {
      ariaLabels: {
        editor: 'Story writing editor',
        characterPanel: 'Character analysis panel',
        suggestionPanel: 'Writing suggestions panel',
        goalPanel: 'Writing goals and progress panel',
      },
      keyboardShortcuts: {
        'Alt+1': 'Focus editor',
        'Alt+2': 'Focus character panel',
        'Alt+3': 'Focus suggestions',
        'Alt+4': 'Focus goals',
        'Ctrl+S': 'Save progress',
        'Ctrl+/': 'Toggle help menu',
      },
      focusOrder: [
        '[data-testid="writing-editor"]',
        '[data-testid="character-panel"]',
        '[data-testid="suggestions-panel"]',
        '[data-testid="goal-panel"]',
      ],
      announcements: {
        save: 'Progress saved successfully',
        analyze: 'Analyzing your story...',
        complete: 'Analysis complete',
        error: 'An error occurred',
      },
      highContrast: {
        enabled: false,
        theme: {
          background: '#ffffff',
          foreground: '#000000',
          accent: '#0066cc',
          border: '#666666',
        },
      },
    };

    this.initializeKeyboardListeners();
    this.initializeHighContrastMode();
  }

  static getInstance(): AccessibilityManager {
    if (!AccessibilityManager.instance) {
      AccessibilityManager.instance = new AccessibilityManager();
    }
    return AccessibilityManager.instance;
  }

  private initializeKeyboardListeners(): void {
    document.addEventListener('keydown', ((e: globalThis.KeyboardEvent) => {
      this.handleKeyboardNavigation(e as unknown as KeyboardEvent);
    }) as EventListener);

    document.addEventListener('focusin', ((e: globalThis.FocusEvent) => {
      this.handleFocusChange(e as unknown as FocusEvent);
    }) as EventListener);
  }

  handleKeyboardNavigation(
    event: KeyboardEvent | globalThis.KeyboardEvent
  ): void {
    // Handle keyboard shortcuts
    const shortcut = this.getKeyboardShortcut(event);
    if (shortcut) {
      event.preventDefault();
      this.executeShortcut(shortcut);
      return;
    }

    // Handle tab navigation
    if (event.key === 'Tab') {
      event.preventDefault();
      this.handleTabNavigation(event.shiftKey);
    }
  }

  private getKeyboardShortcut(
    event: KeyboardEvent | globalThis.KeyboardEvent
  ): string | null {
    const modifiers = [];
    if (event.ctrlKey) modifiers.push('Ctrl');
    if (event.altKey) modifiers.push('Alt');
    if (event.shiftKey) modifiers.push('Shift');

    const key = event.key.toUpperCase();
    const shortcut = [...modifiers, key].join('+');

    return this.config.keyboardShortcuts[shortcut] || null;
  }

  private executeShortcut(action: string): void {
    const element = document.querySelector(`[aria-label="${action}"]`);
    if (element instanceof HTMLElement) {
      element.focus();
      element.click();
    }
  }

  private handleTabNavigation(reverse: boolean): void {
    const elements = this.getFocusableElements();
    if (elements.length === 0) return;

    this.currentFocusIndex = this.getNextFocusIndex(elements.length, reverse);
    elements[this.currentFocusIndex].focus();
  }

  private getNextFocusIndex(length: number, reverse: boolean): number {
    if (reverse) {
      return this.currentFocusIndex <= 0
        ? length - 1
        : this.currentFocusIndex - 1;
    }
    return this.currentFocusIndex >= length - 1
      ? 0
      : this.currentFocusIndex + 1;
  }

  private getFocusableElements(): FocusableElement[] {
    return this.config.focusOrder
      .map(selector => document.querySelector(selector))
      .filter(
        (element): element is FocusableElement =>
          element instanceof HTMLElement &&
          (element.tabIndex >= 0 || this.isNativelyFocusable(element))
      );
  }

  private isNativelyFocusable(element: HTMLElement): boolean {
    const focusableTags = ['a', 'button', 'input', 'select', 'textarea'];
    return focusableTags.includes(element.tagName.toLowerCase());
  }

  handleFocusChange(event: FocusEvent): void {
    const target = event.target as FocusableElement;
    if (!target || !(target instanceof HTMLElement)) return;

    this.lastFocusedElement = target;
    this.focusHistory.push(target);
    if (this.focusHistory.length > 10) {
      this.focusHistory.shift();
    }

    this.announceElementContext(target);
  }

  private announceElementContext(element: HTMLElement): void {
    const announcement =
      element.getAttribute('aria-label') ||
      element.getAttribute('aria-description') ||
      element.textContent;

    if (announcement) {
      this.announce(announcement);
    }
  }

  announce(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
    const announcer =
      document.getElementById('accessibility-announcer') ||
      this.createAnnouncer();

    announcer.setAttribute('aria-live', priority);
    announcer.textContent = message;

    // Clear after a delay to ensure screen readers catch the next announcement
    setTimeout(() => {
      announcer.textContent = '';
    }, 1000);
  }

  private createAnnouncer(): HTMLElement {
    const announcer = document.createElement('div');
    announcer.id = 'accessibility-announcer';
    announcer.className = 'sr-only';
    announcer.setAttribute('aria-live', 'polite');
    document.body.appendChild(announcer);
    return announcer;
  }

  getAriaLabel(key: string): string {
    return this.config.ariaLabels[key] || '';
  }

  getKeyboardShortcuts(): { [key: string]: string } {
    return this.config.keyboardShortcuts;
  }

  getFocusOrder(): string[] {
    return this.config.focusOrder;
  }

  restoreLastFocus(): void {
    this.lastFocusedElement?.focus();
  }

  updateAriaLabel(key: string, label: string): void {
    this.config.ariaLabels[key] = label;
    const element = document.querySelector(`[data-testid="${key}"]`);
    if (element) {
      element.setAttribute('aria-label', label);
    }
  }

  addKeyboardShortcut(shortcut: string, action: string): void {
    this.config.keyboardShortcuts[shortcut] = action;
  }

  updateFocusOrder(order: string[]): void {
    this.config.focusOrder = order;
  }

  private initializeHighContrastMode(): void {
    // Check system preferences
    const prefersHighContrast = window.matchMedia(
      '(forced-colors: active)'
    ).matches;
    if (prefersHighContrast) {
      this.enableHighContrastMode();
    }

    // Listen for system preference changes
    window.matchMedia('(forced-colors: active)').addListener(e => {
      if (e.matches) {
        this.enableHighContrastMode();
      } else {
        this.disableHighContrastMode();
      }
    });
  }

  enableHighContrastMode(): void {
    this.config.highContrast.enabled = true;
    document.documentElement.setAttribute('data-high-contrast', 'true');
    this.applyHighContrastTheme();
    this.announce('High contrast mode enabled', 'polite');
  }

  disableHighContrastMode(): void {
    this.config.highContrast.enabled = false;
    document.documentElement.removeAttribute('data-high-contrast');
    this.removeHighContrastTheme();
    this.announce('High contrast mode disabled', 'polite');
  }

  private applyHighContrastTheme(): void {
    const { theme } = this.config.highContrast;
    const style = document.createElement('style');
    style.id = 'high-contrast-theme';
    style.textContent = `
      [data-high-contrast="true"] {
        --background-color: ${theme.background};
        --foreground-color: ${theme.foreground};
        --accent-color: ${theme.accent};
        --border-color: ${theme.border};
      }

      [data-high-contrast="true"] * {
        background-color: var(--background-color) !important;
        color: var(--foreground-color) !important;
        border-color: var(--border-color) !important;
      }

      [data-high-contrast="true"] a,
      [data-high-contrast="true"] button,
      [data-high-contrast="true"] input,
      [data-high-contrast="true"] select {
        border: 2px solid var(--border-color) !important;
      }

      [data-high-contrast="true"] a:focus,
      [data-high-contrast="true"] button:focus,
      [data-high-contrast="true"] input:focus,
      [data-high-contrast="true"] select:focus {
        outline: 3px solid var(--accent-color) !important;
        outline-offset: 2px !important;
      }

      [data-high-contrast="true"] ::-webkit-scrollbar-thumb {
        background-color: var(--border-color) !important;
      }

      [data-high-contrast="true"] ::-webkit-scrollbar-track {
        background-color: var(--background-color) !important;
      }
    `;
    document.head.appendChild(style);
  }

  private removeHighContrastTheme(): void {
    const style = document.getElementById('high-contrast-theme');
    if (style) {
      style.remove();
    }
  }

  isHighContrastEnabled(): boolean {
    return this.config.highContrast.enabled;
  }

  setHighContrastTheme(
    theme: Partial<AccessibilityConfig['highContrast']['theme']>
  ): void {
    this.config.highContrast.theme = {
      ...this.config.highContrast.theme,
      ...theme,
    };
    if (this.config.highContrast.enabled) {
      this.applyHighContrastTheme();
    }
  }
}
