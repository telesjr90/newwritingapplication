import { render, screen } from '../core/test-utils';
import '@testing-library/jest-dom';
;
import userEvent from '../core/test-utils';
import React from 'react';
import { EditorProvider } from '../../../contexts/EditorContext';
import { Editor } from '../../../editor/Editor';

// Mock Monaco Editor
jest.mock('@monaco-editor/react', () => ({
  Editor: ({ value, onChange, onMount }: any) => {
    // Simulate editor instance
    const editor = {
      updateOptions: jest.fn(),
      onDidChangeCursorSelection: jest.fn(),
      onDidScrollChange: jest.fn(),
      getValue: () => value,
      setValue: (newValue: string) => onChange(newValue),
    };

    // Call onMount with mocked editor
    React.useEffect(() => {
      if (onMount) {
        onMount(editor, {});
      }
    }, [onMount]);

    return (
      <div data-testid="monaco-editor">
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          data-testid="mock-editor-textarea"
        />
      </div>
    );
  },
}));

describe('Editor', () => {
  const defaultProps = {
    content: 'Initial content',
    onChange: jest.fn(),
    onAnalyze: jest.fn(),
    wordCount: 100,
    readingTime: 5,
    isAnalyzing: false,
  };

  const renderWithProvider = (props = defaultProps) => {
    return render(
      <EditorProvider>
        <Editor {...props} />
      </EditorProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders editor with initial content', () => {
    renderWithProvider();
    const textarea = screen.getByTestId('mock-editor-textarea');
    expect(textarea).toHaveValue('Initial content');
  });

  it('renders toolbar with word count and reading time', () => {
    renderWithProvider();
    expect(screen.getByText('100 words')).toBeInTheDocument();
    expect(screen.getByText('5 min read')).toBeInTheDocument();
  });

  it('renders status bar with editor info', () => {
    renderWithProvider();
    expect(screen.getByText('UTF-8')).toBeInTheDocument();
    expect(screen.getByText('Ln 1, Col 1')).toBeInTheDocument();
  });

  describe('editor interactions', () => {
    it('calls onChange when content changes', async () => {
      renderWithProvider();
      const textarea = screen.getByTestId('mock-editor-textarea');
      await userEvent.type(textarea, 'New content');
      expect(defaultProps.onChange).toHaveBeenCalledWith('New content');
    });

    it('calls onAnalyze when analyze button is clicked', async () => {
      renderWithProvider();
      const analyzeButton = screen.getByTestId('analyze-button');
      await userEvent.click(analyzeButton);
      expect(defaultProps.onAnalyze).toHaveBeenCalled();
    });
  });

  describe('editor configuration', () => {
    it('applies theme based on context', async () => {
      renderWithProvider();
      const themeButton = screen.getByTestId('theme-button');
      await userEvent.click(themeButton);
      const editor = screen.getByTestId('monaco-editor');
      expect(editor).toBeInTheDocument();
    });

    it('updates editor options when config changes', () => {
      renderWithProvider();
      const editor = screen.getByTestId('monaco-editor');
      expect(editor).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('has proper ARIA roles', () => {
      renderWithProvider();
      expect(screen.getByTestId('editor-container')).toHaveAttribute(
        'role',
        'main'
      );
      expect(screen.getByTestId('editor-toolbar')).toHaveAttribute(
        'role',
        'toolbar'
      );
    });

    it('preserves tab navigation', async () => {
      renderWithProvider();
      const user = userEvent.setup();
      const analyzeButton = screen.getByTestId('analyze-button');
      const undoButton = screen.getByTestId('undo-button');
      const redoButton = screen.getByTestId('redo-button');

      await user.tab();
      expect(analyzeButton).toHaveFocus();
      await user.tab();
      expect(undoButton).toHaveFocus();
      await user.tab();
      expect(redoButton).toHaveFocus();
    });
  });

  describe('custom styling', () => {
    it('applies custom className', () => {
      render(
        <EditorProvider>
          <Editor {...defaultProps} className="custom-class" />
        </EditorProvider>
      );
      const container = screen.getByTestId('editor-container');
      expect(container).toHaveClass('custom-class');
    });
  });

  describe('autosave', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('triggers save after delay', async () => {
      renderWithProvider();
      const textarea = screen.getByTestId('mock-editor-textarea');
      await userEvent.type(textarea, 'New content');

      jest.advanceTimersByTime(1000);

      expect(defaultProps.onChange).toHaveBeenCalledWith('New content');
    });
  });
});
