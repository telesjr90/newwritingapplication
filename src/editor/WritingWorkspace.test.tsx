import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Mock } from 'jest-mock';
import { useProgressStore } from '../progress/store';
import { TextAnalysis } from './types';
import { WritingWorkspace } from './WritingWorkspace';

interface TextEditorProps {
  projectId: string;
  initialContent?: string;
  onContentChange: (content: string) => void;
  onWordCountChange: (count: number) => void;
}

interface AnalysisPanelProps {
  content: string;
  onAnalysisComplete: (analysis: TextAnalysis) => void;
}

// Mock child components
jest.mock('./TextEditor', () => ({
  TextEditor: ({ onContentChange, onWordCountChange }: TextEditorProps) => (
    <div data-testid="text-editor">
      <button
        onClick={() => {
          onContentChange('Updated content');
          onWordCountChange(2);
        }}
      >
        Update Content
      </button>
    </div>
  ),
}));

jest.mock('./AnalysisPanel', () => ({
  AnalysisPanel: ({ content, onAnalysisComplete }: AnalysisPanelProps) => (
    <div data-testid="analysis-panel">
      Content: {content}
      <button
        onClick={() =>
          onAnalysisComplete({
            readability: {
              score: 75,
              level: 'Good',
              suggestions: [],
            },
            style: {
              passiveVoice: 15,
              sentenceLengthVariation: 0.8,
              suggestions: [],
            },
            structure: {
              paragraphCount: 1,
              sentenceCount: 1,
              suggestions: [],
            },
            emotions: {
              dominant: 'Neutral',
              intensity: 0.6,
              suggestions: [],
            },
          })
        }
      >
        Complete Analysis
      </button>
    </div>
  ),
}));

// Mock progress store
jest.mock('../progress/store');

describe('WritingWorkspace', () => {
  const mockUpdateMetrics = jest.fn();

  beforeEach(() => {
    (useProgressStore as unknown as Mock).mockReturnValue({
      updateMetrics: mockUpdateMetrics,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders editor and analysis panel', () => {
    render(<WritingWorkspace projectId="project-1" />);

    expect(screen.getByTestId('text-editor')).toBeInTheDocument();
    expect(screen.getByTestId('analysis-panel')).toBeInTheDocument();
  });

  it('updates content and word count when editor changes', async () => {
    render(<WritingWorkspace projectId="project-1" />);

    await userEvent.click(screen.getByText('Update Content'));

    expect(screen.getByText('Content: Updated content')).toBeInTheDocument();
    expect(mockUpdateMetrics).toHaveBeenCalledWith(
      expect.objectContaining({
        dailyWordCount: expect.objectContaining({
          current: 2,
        }),
      })
    );
  });

  it('updates metrics when analysis completes', async () => {
    render(<WritingWorkspace projectId="project-1" initialContent="Test" />);

    await userEvent.click(screen.getByText('Complete Analysis'));

    expect(mockUpdateMetrics).toHaveBeenCalledWith(
      expect.objectContaining({
        weeklyProgress: expect.objectContaining({
          current: 4, // length of "Test"
        }),
      })
    );
  });

  it('initializes with provided content', () => {
    render(
      <WritingWorkspace projectId="project-1" initialContent="Initial text" />
    );

    expect(screen.getByText('Content: Initial text')).toBeInTheDocument();
  });

  it('maintains responsive layout', () => {
    render(<WritingWorkspace projectId="project-1" />);

    const container = screen.getByTestId('text-editor').parentElement;
    expect(container).toHaveClass('MuiGrid-item');
    expect(container).toHaveClass('MuiGrid-grid-xs-12');
    expect(container).toHaveClass('MuiGrid-grid-md-8');

    const analysisContainer =
      screen.getByTestId('analysis-panel').parentElement;
    expect(analysisContainer).toHaveClass('MuiGrid-item');
    expect(analysisContainer).toHaveClass('MuiGrid-grid-xs-12');
    expect(analysisContainer).toHaveClass('MuiGrid-grid-md-4');
  });
});
