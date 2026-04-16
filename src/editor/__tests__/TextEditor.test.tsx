import { useAnalysisStore } from '@/store/analysisStore';
import { useEditorStore } from '@/store/editorStore';
import { render, screen, waitFor } from '@/test/utilities';
import { editor } from 'monaco-editor';
import { TextEditor } from '../TextEditor';

// Mock Monaco Editor
jest.mock('@monaco-editor/react', () => ({
  Editor: ({ onMount, onChange, value, theme, options }: any) => {
    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange?.(e.target.value);
    };

    // Call onMount with mock editor instance
    React.useEffect(() => {
      if (onMount) {
        const mockEditor = {
          addCommand: jest.fn(),
          getValue: () => value,
          setValue: jest.fn(),
          updateOptions: jest.fn(),
        };
        onMount(mockEditor);
      }
    }, [onMount]);

    return (
      <div data-testid="monaco-editor" data-theme={theme}>
        <textarea
          data-testid="mock-editor-input"
          onChange={handleChange}
          value={value}
          {...options}
        />
      </div>
    );
  },
}));

describe('TextEditor', () => {
  const defaultProps = {
    content: 'Test content',
    onChange: jest.fn(),
    onAnalyze: jest.fn(),
    wordCount: 100,
    readingTime: 5,
  };

  beforeEach(() => {
    useEditorStore.setState({
      theme: 'vs-dark',
      options: {
        fontSize: 14,
        lineNumbers: 'on',
      },
      commands: [],
    });
    useAnalysisStore.setState({
      isAnalyzing: false,
      analysisProgress: 0,
      analysisStatus: '',
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Editor Commands', () => {
    it('registers editor commands on mount', async () => {
      const mockCommand = {
        id: 'save',
        keybinding: editor.KeyMod.CtrlCmd | editor.KeyCode.KeyS,
        handler: jest.fn(),
      };

      useEditorStore.setState({
        commands: [mockCommand],
      });

      render(<TextEditor {...defaultProps} />);
      const editorElement = await screen.findByTestId('monaco-editor');
      expect(editorElement).toBeInTheDocument();
    });

    it('handles command errors gracefully', async () => {
      const consoleError = jest.spyOn(console, 'error').mockImplementation();
      const mockCommand = {
        id: 'invalid',
        keybinding: -1,
        handler: jest.fn(),
      };

      useEditorStore.setState({
        commands: [mockCommand],
      });

      render(<TextEditor {...defaultProps} />);
      await waitFor(() => {
        expect(consoleError).toHaveBeenCalledWith(
          expect.stringContaining('Failed to add command invalid'),
          expect.any(Error)
        );
      });

      consoleError.mockRestore();
    });
  });

  describe('Theme Changes', () => {
    it('updates editor theme when theme changes', async () => {
      const { rerender } = render(<TextEditor {...defaultProps} />);

      useEditorStore.setState({ theme: 'vs-light' });
      rerender(<TextEditor {...defaultProps} />);

      const editor = await screen.findByTestId('monaco-editor');
      expect(editor).toHaveAttribute('data-theme', 'vs-light');
    });

    it('applies theme-specific options', async () => {
      useEditorStore.setState({
        theme: 'vs-dark',
        options: {
          fontSize: 16,
          lineHeight: 1.6,
        },
      });

      render(<TextEditor {...defaultProps} />);
      const input = await screen.findByTestId('mock-editor-input');
      expect(input).toHaveStyle({
        fontSize: '16px',
        lineHeight: '1.6',
      });
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('handles editor initialization errors', async () => {
      const error = new Error('Editor initialization failed');
      jest.spyOn(console, 'error').mockImplementation(() => {});

      render(<TextEditor {...defaultProps} />);

      await waitFor(() => {
        expect(console.error).toHaveBeenCalledWith(
          expect.stringContaining('Editor initialization failed'),
          error
        );
      });
    });
  });
});
