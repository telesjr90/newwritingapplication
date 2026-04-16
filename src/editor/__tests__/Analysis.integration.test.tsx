import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useProgressStore } from '../../progress/store';
import { TextAnalysis } from '../types';
import { WritingWorkspace } from '../WritingWorkspace';

// Mock worker communication
const mockAnalyzeText = jest.fn();
jest.mock('../../workers/analysis', () => ({
  analyzeText: (text: string) =>
    mockAnalyzeText(text).then(
      () =>
        ({
          readability: {
            score: 75,
            level: 'Good',
            suggestions: ['Consider shorter sentences'],
          },
          style: {
            passiveVoice: 15,
            sentenceLengthVariation: 0.8,
            suggestions: ['Reduce passive voice usage'],
          },
          structure: {
            paragraphCount: 3,
            sentenceCount: 12,
            suggestions: ['Add more paragraph breaks'],
          },
          emotions: {
            dominant: 'Neutral',
            intensity: 0.6,
            suggestions: ['Add more emotional content'],
          },
        } as TextAnalysis)
    ),
}));

describe('Text Analysis Integration', () => {
  beforeEach(() => {
    mockAnalyzeText.mockClear();
  });

  it('analyzes text and updates metrics when content changes', async () => {
    render(
      <WritingWorkspace
        projectId="test-project"
        initialContent="This is a test paragraph. It contains multiple sentences for analysis."
      />
    );

    // Wait for initial analysis
    await waitFor(() => {
      expect(mockAnalyzeText).toHaveBeenCalled();
    });

    // Verify analysis results are displayed
    expect(screen.getByText('Readability Score: 75')).toBeInTheDocument();
    expect(screen.getByText('Passive Voice: 15%')).toBeInTheDocument();
    expect(screen.getByText('Paragraphs: 3')).toBeInTheDocument();
    expect(screen.getByText('Emotional Tone: Neutral')).toBeInTheDocument();
  });

  it('updates progress metrics based on analysis results', async () => {
    render(
      <WritingWorkspace
        projectId="test-project"
        initialContent="Initial test content."
      />
    );

    const store = useProgressStore.getState();
    const initialMetrics = store.metrics;

    // Wait for analysis and metrics update
    await waitFor(() => {
      const updatedMetrics = useProgressStore.getState().metrics;
      expect(updatedMetrics.dailyWordCount.current).toBeGreaterThan(
        initialMetrics.dailyWordCount.current
      );
    });
  });

  it('provides real-time feedback during typing', async () => {
    render(<WritingWorkspace projectId="test-project" />);

    // Simulate typing
    const editor = screen.getByRole('textbox');
    await userEvent.type(editor, 'New content being typed.');

    // Verify analysis is triggered
    await waitFor(() => {
      expect(mockAnalyzeText).toHaveBeenCalledWith('New content being typed.');
    });

    // Verify feedback is updated
    expect(screen.getByText(/Consider shorter sentences/i)).toBeInTheDocument();
  });

  it('maintains analysis history', async () => {
    render(<WritingWorkspace projectId="test-project" />);

    const store = useProgressStore.getState();
    const initialSnapshot = store.takeSnapshot();

    // Simulate content changes
    const editor = screen.getByRole('textbox');
    await userEvent.type(editor, 'First paragraph.\n\nSecond paragraph.');

    // Take another snapshot
    const updatedSnapshot = store.takeSnapshot();

    // Verify history tracking
    expect(updatedSnapshot.metrics.dailyWordCount.current).toBeGreaterThan(
      initialSnapshot.metrics.dailyWordCount.current
    );
  });

  it('integrates analysis with goal tracking', async () => {
    const store = useProgressStore.getState();
    store.addGoal({
      title: 'Write Test Content',
      wordCount: 100,
      description: 'Create test content with good metrics',
    });

    render(<WritingWorkspace projectId="test-project" />);

    // Simulate writing content
    const editor = screen.getByRole('textbox');
    await userEvent.type(
      editor,
      'A long paragraph of test content that should contribute to the goal progress. ' +
        'This content should be analyzed and metrics should be updated accordingly.'
    );

    // Verify goal progress update
    await waitFor(() => {
      const goals = Object.values(store.goals);
      const goal = goals[0];
      expect(goal.wordCount).toBeGreaterThan(0);
    });
  });

  it('handles analysis errors gracefully', async () => {
    // Mock analysis error
    mockAnalyzeText.mockRejectedValueOnce(new Error('Analysis failed'));

    render(<WritingWorkspace projectId="test-project" />);

    // Verify error handling
    await waitFor(() => {
      expect(screen.getByText(/Analysis Error/i)).toBeInTheDocument();
      expect(
        screen.getByText(/Unable to analyze content. Please try again./i)
      ).toBeInTheDocument();
    });
  });

  it('provides accessibility features for analysis results', async () => {
    render(<WritingWorkspace projectId="test-project" />);

    // Verify ARIA attributes
    await waitFor(() => {
      const analysisPanel = screen.getByRole('complementary');
      expect(analysisPanel).toHaveAttribute('aria-label', 'Analysis Results');

      const metrics = screen.getByRole('region', { name: /metrics/i });
      expect(metrics).toBeInTheDocument();

      const suggestions = screen.getByRole('list', { name: /suggestions/i });
      expect(suggestions).toBeInTheDocument();
    });
  });
});
