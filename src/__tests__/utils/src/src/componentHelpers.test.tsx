import {
  createMockComponent,
  createTestId,
  mockComponent,
  mockIntersectionObserver,
  mockResizeObserver,
} from './componentHelpers';
import { render, screen } from './core/test-utils';

describe('Component Helpers', () => {
  describe('createMockComponent', () => {
    it('creates a component with correct display name', () => {
      const MockComp = createMockComponent('TestComponent');
      expect(MockComp.displayName).toBe('TestComponent');
    });

    it('renders with correct test ID', () => {
      const MockComp = createMockComponent('TestComponent');
      render(<MockComp>Test Content</MockComp>);

      expect(screen.getByTestId('mock-testcomponent')).toBeInTheDocument();
    });

    it('passes through props and children', () => {
      const MockComp = createMockComponent('TestComponent');
      const testClass = 'test-class';

      render(
        <MockComp className={testClass}>
          <span>Child Content</span>
        </MockComp>
      );

      const element = screen.getByTestId('mock-testcomponent');
      expect(element).toHaveClass(testClass);
      expect(element).toHaveTextContent('Child Content');
    });
  });

  describe('mockComponent', () => {
    it('creates and registers mock component', () => {
      const path = '../components/TestComponent';
      const mockComp = mockComponent(path, 'TestComponent');

      const importedComp = require(path);
      expect(importedComp).toBe(mockComp);
      expect(importedComp.displayName).toBe('TestComponent');
    });
  });

  describe('createTestId', () => {
    it('creates test ID without suffix', () => {
      expect(createTestId('button')).toBe('button');
    });

    it('creates test ID with suffix', () => {
      expect(createTestId('button', 'submit')).toBe('button-submit');
    });
  });

  describe('mockResizeObserver', () => {
    it('mocks ResizeObserver correctly', () => {
      const mock = mockResizeObserver();

      expect(window.ResizeObserver).toBeDefined();
      expect(mock).toHaveBeenCalled();

      const observer = new window.ResizeObserver(() => {});
      expect(observer.observe).toBeDefined();
      expect(observer.unobserve).toBeDefined();
      expect(observer.disconnect).toBeDefined();
    });

    it('provides working mock methods', () => {
      mockResizeObserver();
      const observer = new window.ResizeObserver(() => {});
      const element = document.createElement('div');

      expect(() => {
        observer.observe(element);
        observer.unobserve(element);
        observer.disconnect();
      }).not.toThrow();
    });
  });

  describe('mockIntersectionObserver', () => {
    it('mocks IntersectionObserver correctly', () => {
      const mock = mockIntersectionObserver();

      expect(window.IntersectionObserver).toBeDefined();
      expect(mock).toHaveBeenCalled();

      const observer = new window.IntersectionObserver(() => {});
      expect(observer.observe).toBeDefined();
      expect(observer.unobserve).toBeDefined();
      expect(observer.disconnect).toBeDefined();
    });

    it('provides working mock methods', () => {
      mockIntersectionObserver();
      const observer = new window.IntersectionObserver(() => {});
      const element = document.createElement('div');

      expect(() => {
        observer.observe(element);
        observer.unobserve(element);
        observer.disconnect();
      }).not.toThrow();
    });
  });
});
