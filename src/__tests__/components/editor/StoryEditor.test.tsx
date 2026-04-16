import { fireEvent, render, screen, waitFor } from '../core/test-utils';
;
import { StoryEditor } from '../../../editor/StoryEditor';

// Mock logger
jest.mock('../../../utils/logger', () => ({
  createLogger: () => ({
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  }),
}));

describe('StoryEditor', () => {
  const mockContent = 'Test story content';

  it('should render with initial content', () => {
    render(<StoryEditor initialContent={mockContent} />);
    expect(screen.getByDisplayValue(mockContent)).toBeInTheDocument();
  });

  it('should handle content changes', () => {
    render(<StoryEditor />);
    const textarea = screen.getByPlaceholderText('Write your story here...');
    fireEvent.change(textarea, { target: { value: mockContent } });
    expect(textarea).toHaveValue(mockContent);
  });

  it('should handle save action', async () => {
    const onSave = jest.fn().mockResolvedValue(undefined);
    render(<StoryEditor initialContent={mockContent} onSave={onSave} />);

    const saveButton = screen.getByRole('button', {
      name: /save story content/i,
    });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith(mockContent);
    });
  });

  it('should handle save errors', async () => {
    const consoleSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const onSave = jest.fn().mockRejectedValue(new Error('Save failed'));

    render(<StoryEditor initialContent={mockContent} onSave={onSave} />);

    const saveButton = screen.getByRole('button', {
      name: /save story content/i,
    });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith(mockContent);
      expect(consoleSpy).toHaveBeenCalled();
    });

    consoleSpy.mockRestore();
  });

  it('should handle analyze action', async () => {
    const onAnalyze = jest.fn().mockResolvedValue(undefined);
    render(
      <StoryEditor
        initialContent={mockContent}
        onAnalyze={onAnalyze}
        isAnalyzing={false}
      />
    );

    const analyzeButton = screen.getByRole('button', {
      name: /analyze story/i,
    });
    fireEvent.click(analyzeButton);

    await waitFor(() => {
      expect(onAnalyze).toHaveBeenCalledWith(mockContent);
    });
  });

  it('should handle analyze errors', async () => {
    const consoleSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const onAnalyze = jest.fn().mockRejectedValue(new Error('Analysis failed'));

    render(
      <StoryEditor
        initialContent={mockContent}
        onAnalyze={onAnalyze}
        isAnalyzing={false}
      />
    );

    const analyzeButton = screen.getByRole('button', {
      name: /analyze story/i,
    });
    fireEvent.click(analyzeButton);

    await waitFor(() => {
      expect(onAnalyze).toHaveBeenCalledWith(mockContent);
      expect(consoleSpy).toHaveBeenCalled();
    });

    consoleSpy.mockRestore();
  });

  it('should show progress during analysis', () => {
    const progress = 45;
    render(
      <StoryEditor
        initialContent={mockContent}
        isAnalyzing={true}
        analysisProgress={progress}
      />
    );

    expect(screen.getByText(`Analyzing... ${progress}%`)).toBeInTheDocument();
  });

  it('should disable buttons when disabled prop is true', () => {
    render(
      <StoryEditor
        initialContent={mockContent}
        disabled={true}
        onSave={jest.fn()}
        onAnalyze={jest.fn()}
      />
    );

    const saveButton = screen.getByRole('button', {
      name: /save story content/i,
    });
    const analyzeButton = screen.getByRole('button', {
      name: /analyze story/i,
    });
    const textarea = screen.getByPlaceholderText('Write your story here...');

    expect(saveButton).toBeDisabled();
    expect(analyzeButton).toBeDisabled();
    expect(textarea).toBeDisabled();
  });

  it('should disable analyze button when content is empty', () => {
    render(<StoryEditor initialContent="" onAnalyze={jest.fn()} />);

    const analyzeButton = screen.getByRole('button', {
      name: /analyze story/i,
    });
    expect(analyzeButton).toBeDisabled();
  });

  it('should disable analyze button during analysis', () => {
    render(
      <StoryEditor
        initialContent={mockContent}
        isAnalyzing={true}
        onAnalyze={jest.fn()}
      />
    );

    const analyzeButton = screen.getByRole('button', {
      name: /analyze story/i,
    });
    expect(analyzeButton).toBeDisabled();
  });

  it('should show loading indicator during save', async () => {
    const onSave = jest.fn().mockImplementation(
      () =>
        new Promise(resolve => {
          setTimeout(resolve, 100);
        })
    );

    render(<StoryEditor initialContent={mockContent} onSave={onSave} />);

    const saveButton = screen.getByRole('button', {
      name: /save story content/i,
    });
    fireEvent.click(saveButton);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });
  });
});
