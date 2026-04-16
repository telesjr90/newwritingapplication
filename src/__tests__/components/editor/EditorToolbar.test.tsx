import { render, screen } from '../core/test-utils';
import '@testing-library/jest-dom';
;
import userEvent from '../core/test-utils';
import { EditorProvider } from '../../../contexts/EditorContext';
import { EditorToolbar } from '../../../editor/EditorToolbar';

describe('EditorToolbar', () => {
  const defaultProps = {
    wordCount: 100,
    readingTime: 5,
    onAnalyze: jest.fn(),
    isAnalyzing: false,
  };

  const renderWithProvider = (props = defaultProps) => {
    return render(
      <EditorProvider>
        <EditorToolbar {...props} />
      </EditorProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders word count and reading time', () => {
    renderWithProvider();
    expect(screen.getByText('100 words')).toBeInTheDocument();
    expect(screen.getByText('5 min read')).toBeInTheDocument();
  });

  describe('analyze button', () => {
    it('renders analyze button in default state', () => {
      renderWithProvider();
      const button = screen.getByTestId('analyze-button');
      expect(button).toBeInTheDocument();
      expect(button).not.toBeDisabled();
    });

    it('renders analyze button in loading state', () => {
      renderWithProvider({ ...defaultProps, isAnalyzing: true });
      const button = screen.getByTestId('analyze-button');
      expect(button).toBeInTheDocument();
      expect(button).toBeDisabled();
    });

    it('calls onAnalyze when clicked', async () => {
      renderWithProvider();
      const button = screen.getByTestId('analyze-button');
      await userEvent.click(button);
      expect(defaultProps.onAnalyze).toHaveBeenCalled();
    });
  });

  describe('editor controls', () => {
    it('renders undo button', () => {
      renderWithProvider();
      const button = screen.getByTestId('undo-button');
      expect(button).toBeInTheDocument();
      expect(button).toBeDisabled(); // Initially disabled as no history
    });

    it('renders redo button', () => {
      renderWithProvider();
      const button = screen.getByTestId('redo-button');
      expect(button).toBeInTheDocument();
      expect(button).toBeDisabled(); // Initially disabled as no history
    });

    it('renders theme toggle button', () => {
      renderWithProvider();
      const button = screen.getByTestId('theme-button');
      expect(button).toBeInTheDocument();
    });

    it('toggles theme when theme button is clicked', async () => {
      renderWithProvider();
      const button = screen.getByTestId('theme-button');
      await userEvent.click(button);
      expect(screen.getByTestId('theme-button')).toHaveAttribute(
        'aria-label',
        'Switch to light theme'
      );
    });
  });

  describe('accessibility', () => {
    it('has accessible buttons with proper labels', () => {
      renderWithProvider();
      expect(screen.getByTestId('undo-button')).toHaveAttribute(
        'aria-label',
        'Undo'
      );
      expect(screen.getByTestId('redo-button')).toHaveAttribute(
        'aria-label',
        'Redo'
      );
      expect(screen.getByTestId('theme-button')).toHaveAttribute(
        'aria-label',
        'Switch to dark theme'
      );
    });

    it('disables buttons appropriately', () => {
      renderWithProvider({ ...defaultProps, isAnalyzing: true });
      expect(screen.getByTestId('analyze-button')).toBeDisabled();
    });
  });

  describe('custom styling', () => {
    it('applies custom className', () => {
      render(
        <EditorProvider>
          <EditorToolbar {...defaultProps} className="custom-class" />
        </EditorProvider>
      );
      const container = screen.getByTestId('editor-toolbar');
      expect(container).toHaveClass('custom-class');
    });
  });
});
