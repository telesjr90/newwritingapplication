import { AccessibilityManager } from './AccessibilityManager';

describe('AccessibilityManager', () => {
  let manager: AccessibilityManager;
  let mockElement: HTMLElement;

  beforeEach(() => {
    manager = AccessibilityManager.getInstance();
    mockElement = document.createElement('div');
    mockElement.setAttribute('data-testid', 'writing-editor');
    mockElement.setAttribute('tabindex', '0');
    document.body.appendChild(mockElement);
  });

  afterEach(() => {
    document.body.innerHTML = '';
    jest.clearAllMocks();
  });

  describe('Keyboard Navigation', () => {
    it('handles tab navigation correctly', () => {
      const elements = [
        'writing-editor',
        'character-panel',
        'suggestions-panel',
        'goal-panel',
      ].map(id => {
        const el = document.createElement('div');
        el.setAttribute('data-testid', id);
        el.setAttribute('tabindex', '0');
        document.body.appendChild(el);
        return el;
      });

      // Forward navigation
      const tabEvent = new KeyboardEvent('keydown', { key: 'Tab' });
      manager.handleKeyboardNavigation(tabEvent);
      expect(document.activeElement).toBe(elements[0]);

      manager.handleKeyboardNavigation(tabEvent);
      expect(document.activeElement).toBe(elements[1]);

      // Backward navigation
      const shiftTabEvent = new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey: true,
      });
      manager.handleKeyboardNavigation(shiftTabEvent);
      expect(document.activeElement).toBe(elements[0]);
    });

    it('executes keyboard shortcuts', () => {
      const editorElement = document.createElement('div');
      editorElement.setAttribute('aria-label', 'Focus editor');
      document.body.appendChild(editorElement);

      const shortcutEvent = new KeyboardEvent('keydown', {
        key: '1',
        altKey: true,
      });

      const focusSpy = jest.spyOn(editorElement, 'focus');
      const clickSpy = jest.spyOn(editorElement, 'click');

      manager.handleKeyboardNavigation(shortcutEvent);

      expect(focusSpy).toHaveBeenCalled();
      expect(clickSpy).toHaveBeenCalled();
    });
  });

  describe('Focus Management', () => {
    it('maintains focus history', () => {
      const elements = ['first', 'second', 'third'].map(id => {
        const el = document.createElement('div');
        el.setAttribute('data-testid', id);
        el.setAttribute('tabindex', '0');
        document.body.appendChild(el);
        return el;
      });

      elements.forEach(el => {
        const focusEvent = new FocusEvent('focusin', { target: el });
        manager.handleFocusChange(focusEvent);
      });

      manager.restoreLastFocus();
      expect(document.activeElement).toBe(elements[2]);
    });

    it('announces focus changes to screen readers', () => {
      const element = document.createElement('button');
      element.setAttribute('aria-label', 'Test Button');
      document.body.appendChild(element);

      const focusEvent = new FocusEvent('focusin', { target: element });
      manager.handleFocusChange(focusEvent);

      const announcer = document.getElementById('accessibility-announcer');
      expect(announcer).toBeTruthy();
      expect(announcer?.textContent).toBe('Test Button');
    });
  });

  describe('ARIA Support', () => {
    it('manages ARIA labels', () => {
      const element = document.createElement('div');
      element.setAttribute('data-testid', 'editor');
      document.body.appendChild(element);

      manager.updateAriaLabel('editor', 'Story Editor');
      expect(element.getAttribute('aria-label')).toBe('Story Editor');
      expect(manager.getAriaLabel('editor')).toBe('Story Editor');
    });

    it('creates and updates live regions', () => {
      manager.announce('Test announcement', 'assertive');

      const announcer = document.getElementById('accessibility-announcer');
      expect(announcer).toBeTruthy();
      expect(announcer?.getAttribute('aria-live')).toBe('assertive');
      expect(announcer?.textContent).toBe('Test announcement');
    });
  });

  describe('Configuration Management', () => {
    it('allows adding new keyboard shortcuts', () => {
      manager.addKeyboardShortcut('Ctrl+T', 'Toggle theme');
      const shortcuts = manager.getKeyboardShortcuts();
      expect(shortcuts['Ctrl+T']).toBe('Toggle theme');
    });

    it('allows updating focus order', () => {
      const newOrder = [
        '[data-testid="goal-panel"]',
        '[data-testid="writing-editor"]',
        '[data-testid="character-panel"]',
      ];

      manager.updateFocusOrder(newOrder);
      expect(manager.getFocusOrder()).toEqual(newOrder);
    });
  });

  describe('Accessibility Requirements', () => {
    it('ensures all interactive elements are keyboard accessible', () => {
      const elements = [
        { tag: 'button', text: 'Click me' },
        { tag: 'a', text: 'Link', href: '#' },
        { tag: 'input', type: 'text' },
      ].map(({ tag, ...props }) => {
        const el = document.createElement(tag);
        Object.entries(props).forEach(([key, value]) => {
          el.setAttribute(key, value);
        });
        document.body.appendChild(el);
        return el;
      });

      elements.forEach(el => {
        expect(manager['isNativelyFocusable'](el)).toBe(true);
      });
    });

    it('maintains focus order during navigation', () => {
      const focusOrder = manager.getFocusOrder();
      const elements = focusOrder.map(selector => {
        const el = document.createElement('div');
        el.setAttribute('data-testid', selector.match(/\[(.*?)\]/)?.[1] || '');
        el.setAttribute('tabindex', '0');
        document.body.appendChild(el);
        return el;
      });

      elements.forEach((el, index) => {
        const tabEvent = new KeyboardEvent('keydown', { key: 'Tab' });
        manager.handleKeyboardNavigation(tabEvent);
        expect(document.activeElement).toBe(elements[index]);
      });
    });

    it('provides screen reader announcements for important changes', () => {
      const changes = [
        { message: 'Saving progress...', priority: 'polite' as const },
        { message: 'Error occurred!', priority: 'assertive' as const },
        { message: 'Analysis complete', priority: 'polite' as const },
      ];

      changes.forEach(({ message, priority }) => {
        manager.announce(message, priority);
        const announcer = document.getElementById('accessibility-announcer');
        expect(announcer?.textContent).toBe(message);
        expect(announcer?.getAttribute('aria-live')).toBe(priority);
      });
    });
  });
});
