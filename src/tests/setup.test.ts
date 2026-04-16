import { render, screen } from '@testing-library/react';

describe('Test Setup', () => {
  it('has access to testing-library/jest-dom matchers', () => {
    render(<div data-testid="test">Test</div>);
    expect(screen.getByTestId('test')).toBeInTheDocument();
  });

  it('has mocked IntersectionObserver', () => {
    expect(window.IntersectionObserver).toBeDefined();
    const observer = new IntersectionObserver(() => {});
    expect(observer.observe).toBeDefined();
  });

  it('has mocked ResizeObserver', () => {
    expect(window.ResizeObserver).toBeDefined();
    const observer = new ResizeObserver(() => {});
    expect(observer.observe).toBeDefined();
  });
}); 