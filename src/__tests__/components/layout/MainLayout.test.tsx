import { fireEvent, render, screen } from '../core/test-utils';
import '@testing-library/jest-dom';
;
import { MainLayout } from '../../../components/layout/MainLayout';

describe('MainLayout', () => {
  const defaultProps = {
    leftPanelWidth: 300,
    rightPanelWidth: 300,
    onPanelResize: jest.fn(),
  };

  const renderWithChildren = () => {
    return render(
      <MainLayout {...defaultProps}>
        <div>Left Panel</div>
        <div>Main Content</div>
        <div>Right Panel</div>
      </MainLayout>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all panels', () => {
    renderWithChildren();
    expect(screen.getByText('Left Panel')).toBeInTheDocument();
    expect(screen.getByText('Main Content')).toBeInTheDocument();
    expect(screen.getByText('Right Panel')).toBeInTheDocument();
  });

  it('renders with initial panel widths', () => {
    renderWithChildren();
    const leftPanel = screen.getByText('Left Panel').closest('[role="region"]');
    const rightPanel = screen.getByText('Right Panel').closest('[role="region"]');

    expect(leftPanel).toHaveStyle({ width: '300px' });
    expect(rightPanel).toHaveStyle({ width: '300px' });
  });

  it('renders with default panel widths when not provided', () => {
    render(
      <MainLayout>
        <div>Left Panel</div>
        <div>Main Content</div>
        <div>Right Panel</div>
      </MainLayout>
    );

    const leftPanel = screen.getByText('Left Panel').closest('[role="region"]');
    const rightPanel = screen.getByText('Right Panel').closest('[role="region"]');

    expect(leftPanel).toHaveStyle({ width: '300px' });
    expect(rightPanel).toHaveStyle({ width: '300px' });
  });

  describe('panel resizing', () => {
    it('handles left panel resize', () => {
      renderWithChildren();
      const leftPanelHandle = screen.getAllByRole('separator')[0];

      // Start resize
      fireEvent.mouseDown(leftPanelHandle, { clientX: 300 });
      // Move mouse
      fireEvent.mouseMove(window, { clientX: 400 });
      // End resize
      fireEvent.mouseUp(window);

      expect(defaultProps.onPanelResize).toHaveBeenCalledWith('left', 400);
    });

    it('handles right panel resize', () => {
      renderWithChildren();
      const rightPanelHandle = screen.getAllByRole('separator')[1];

      // Start resize
      fireEvent.mouseDown(rightPanelHandle, { clientX: 300 });
      // Move mouse
      fireEvent.mouseMove(window, { clientX: 400 });
      // End resize
      fireEvent.mouseUp(window);

      expect(defaultProps.onPanelResize).toHaveBeenCalledWith('right', 400);
    });

    it('maintains panel state after resize', () => {
      renderWithChildren();
      const leftPanelHandle = screen.getAllByRole('separator')[0];

      // Resize left panel
      fireEvent.mouseDown(leftPanelHandle, { clientX: 300 });
      fireEvent.mouseMove(window, { clientX: 400 });
      fireEvent.mouseUp(window);

      const leftPanel = screen.getByText('Left Panel').closest('[role="region"]');
      expect(leftPanel).toHaveStyle({ width: '400px' });
    });
  });

  describe('accessibility', () => {
    it('has correct ARIA role', () => {
      renderWithChildren();
      expect(screen.getByRole('main')).toBeInTheDocument();
    });

    it('preserves custom className', () => {
      render(
        <MainLayout {...defaultProps} className="custom-class">
          <div>Left Panel</div>
          <div>Main Content</div>
          <div>Right Panel</div>
        </MainLayout>
      );

      const mainElement = screen.getByRole('main');
      expect(mainElement).toHaveClass('custom-class');
    });
  });

  describe('responsive behavior', () => {
    beforeEach(() => {
      // Mock window dimensions
      Object.defineProperty(window, 'innerWidth', { value: 1024 });
      Object.defineProperty(window, 'innerHeight', { value: 768 });
    });

    it('maintains minimum panel widths', () => {
      renderWithChildren();
      const leftPanelHandle = screen.getAllByRole('separator')[0];

      // Try to resize below minimum
      fireEvent.mouseDown(leftPanelHandle, { clientX: 300 });
      fireEvent.mouseMove(window, { clientX: 100 });
      fireEvent.mouseUp(window);

      const leftPanel = screen.getByText('Left Panel').closest('[role="region"]');
      expect(leftPanel).toHaveStyle({ width: '200px' });
    });

    it('maintains maximum panel widths', () => {
      renderWithChildren();
      const leftPanelHandle = screen.getAllByRole('separator')[0];

      // Try to resize above maximum
      fireEvent.mouseDown(leftPanelHandle, { clientX: 300 });
      fireEvent.mouseMove(window, { clientX: 600 });
      fireEvent.mouseUp(window);

      const leftPanel = screen.getByText('Left Panel').closest('[role="region"]');
      expect(leftPanel).toHaveStyle({ width: '500px' });
    });
  });
});
