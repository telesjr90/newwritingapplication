import '@testing-library/jest-dom';

describe('Test Setup', () => {
  it('has proper DOM environment', () => {
    const element = document.createElement('div');
    expect(element).toBeInstanceOf(HTMLElement);
  });

  it('has working matchMedia mock', () => {
    expect(window.matchMedia).toBeDefined();
    const mql = window.matchMedia('(min-width: 768px)');
    expect(mql.matches).toBeDefined();
  });

  it('has working IntersectionObserver mock', () => {
    expect(window.IntersectionObserver).toBeDefined();
    const observer = new IntersectionObserver(() => {});
    expect(observer.observe).toBeDefined();
  });

  it('has working ResizeObserver mock', () => {
    expect(window.ResizeObserver).toBeDefined();
    const observer = new ResizeObserver(() => {});
    expect(observer.observe).toBeDefined();
  });
}); 