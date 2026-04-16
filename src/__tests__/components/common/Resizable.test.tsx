import { fireEvent, render, screen } from '../core/test-utils';
import '@testing-library/jest-dom';
;
import { Resizable } from '../../../components/common/Resizable';

describe('Resizable', () => {
  const defaultProps = {
    width: 300,
    minWidth: 200,
    maxWidth: 500,
    onResize: jest.fn(),
    onResizeStart: jest.fn(),
    onResizeEnd: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with initial width', () => {
    render(<Resizable {...defaultProps}>Content</Resizable>);
    const container = screen.getByRole('region');
    expect(container).toHaveStyle({ width: '300px' });
  });

  it('renders children', () => {
    render(<Resizable {...defaultProps}>Test Content</Resizable>);
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('renders resize handle', () => {
    render(<Resizable {...defaultProps}>Content</Resizable>);
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  describe('resize behavior', () => {
    beforeEach(() => {
      // Mock window dimensions
      Object.defineProperty(window, 'innerWidth', { value: 1024 });
      Object.defineProperty(window, 'innerHeight', { value: 768 });
    });

    it('starts resize on mouse down', () => {
      render(<Resizable {...defaultProps}>Content</Resizable>);
      const handle = screen.getByRole('separator');

      fireEvent.mouseDown(handle, { clientX: 300 });

      expect(defaultProps.onResizeStart).toHaveBeenCalled();
      expect(document.body.style.cursor).toBe('col-resize');
      expect(document.body.style.userSelect).toBe('none');
    });

    it('handles mouse move during resize', () => {
      render(<Resizable {...defaultProps}>Content</Resizable>);
      const handle = screen.getByRole('separator');

      // Start resize
      fireEvent.mouseDown(handle, { clientX: 300 });

      // Move mouse
      fireEvent.mouseMove(window, { clientX: 400 });

      expect(defaultProps.onResize).toHaveBeenCalledWith(400);
    });

    it('respects minimum width', () => {
      render(<Resizable {...defaultProps}>Content</Resizable>);
      const handle = screen.getByRole('separator');

      // Start resize
      fireEvent.mouseDown(handle, { clientX: 300 });

      // Try to resize below minimum
      fireEvent.mouseMove(window, { clientX: 100 });

      expect(defaultProps.onResize).toHaveBeenCalledWith(200);
    });

    it('respects maximum width', () => {
      render(<Resizable {...defaultProps}>Content</Resizable>);
      const handle = screen.getByRole('separator');

      // Start resize
      fireEvent.mouseDown(handle, { clientX: 300 });

      // Try to resize above maximum
      fireEvent.mouseMove(window, { clientX: 600 });

      expect(defaultProps.onResize).toHaveBeenCalledWith(500);
    });

    it('ends resize on mouse up', () => {
      render(<Resizable {...defaultProps}>Content</Resizable>);
      const handle = screen.getByRole('separator');

      // Start and end resize
      fireEvent.mouseDown(handle, { clientX: 300 });
      fireEvent.mouseUp(window);

      expect(defaultProps.onResizeEnd).toHaveBeenCalled();
      expect(document.body.style.cursor).toBe('');
      expect(document.body.style.userSelect).toBe('');
    });

    it('cleans up event listeners on unmount during resize', () => {
      const { unmount } = render(<Resizable {...defaultProps}>Content</Resizable>);
      const handle = screen.getByRole('separator');

      // Start resize
      fireEvent.mouseDown(handle, { clientX: 300 });

      // Unmount during resize
      unmount();

      // Move mouse after unmount
      fireEvent.mouseMove(window, { clientX: 400 });

      expect(defaultProps.onResize).not.toHaveBeenCalledWith(400);
    });
  });

  describe('accessibility', () => {
    it('has correct ARIA attributes', () => {
      render(<Resizable {...defaultProps}>Content</Resizable>);

      const container = screen.getByRole('region');
      expect(container).toHaveAttribute('aria-label', 'Resizable panel');

      const handle = screen.getByRole('separator');
      expect(handle).toHaveAttribute('aria-orientation', 'vertical');
    });
  });
});
