import { render, screen } from '../core/test-utils';
import '@testing-library/jest-dom';
;
import { EditorProvider } from '../../../contexts/EditorContext';
import { EditorStatusBar } from '../../../editor/EditorStatusBar';

describe('EditorStatusBar', () => {
  const defaultProps = {
    wordCount: 100,
    readingTime: 5,
  };

  const renderWithProvider = (props = defaultProps) => {
    return render(
      <EditorProvider>
        <EditorStatusBar {...props} />
      </EditorProvider>
    );
  };

  it('renders word count and reading time', () => {
    renderWithProvider();
    expect(screen.getByText('100 words • 5 min read')).toBeInTheDocument();
  });

  it('renders cursor position', () => {
    renderWithProvider();
    expect(screen.getByText('Ln 1, Col 1')).toBeInTheDocument();
  });

  describe('editor info', () => {
    it('renders word wrap status', () => {
      renderWithProvider();
      expect(screen.getByText('Wrap')).toBeInTheDocument();
    });

    it('renders theme indicator', () => {
      renderWithProvider();
      const themeIcon = screen.getByTestId('theme-icon');
      expect(themeIcon).toBeInTheDocument();
    });

    it('renders font size and line height', () => {
      renderWithProvider();
      expect(screen.getByText('14px • 150%')).toBeInTheDocument();
    });

    it('renders encoding', () => {
      renderWithProvider();
      expect(screen.getByText('UTF-8')).toBeInTheDocument();
    });
  });

  describe('selection info', () => {
    it('renders single cursor position', () => {
      renderWithProvider();
      expect(screen.getByText('Ln 1, Col 1')).toBeInTheDocument();
    });

    it('renders selection range when text is selected', () => {
      render(
        <EditorProvider
          initialState={{
            selection: {
              startLine: 1,
              startColumn: 1,
              endLine: 2,
              endColumn: 5,
            },
          }}
        >
          <EditorStatusBar {...defaultProps} />
        </EditorProvider>
      );
      expect(screen.getByText('Ln 1, Col 1 → Ln 2, Col 5')).toBeInTheDocument();
    });
  });

  describe('custom styling', () => {
    it('applies custom className', () => {
      render(
        <EditorProvider>
          <EditorStatusBar {...defaultProps} className="custom-class" />
        </EditorProvider>
      );
      const container = screen.getByTestId('status-bar');
      expect(container).toHaveClass('custom-class');
    });
  });

  describe('accessibility', () => {
    it('has proper ARIA role', () => {
      renderWithProvider();
      const statusBar = screen.getByTestId('status-bar');
      expect(statusBar).toHaveAttribute('role', 'status');
    });

    it('has accessible text content', () => {
      renderWithProvider();
      const statusBar = screen.getByTestId('status-bar');
      expect(statusBar).toHaveTextContent('words');
      expect(statusBar).toHaveTextContent('min read');
      expect(statusBar.textContent).toMatch(/Ln \d+, Col \d+/);
    });
  });
});
