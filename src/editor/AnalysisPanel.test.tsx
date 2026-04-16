import { render, screen, waitFor } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import { AnalysisPanel } from './AnalysisPanel';

describe('AnalysisPanel', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows initial empty state', () => {
    render(<AnalysisPanel content="" />);

    expect(
      screen.getByText('Start writing to see analysis')
    ).toBeInTheDocument();
  });

  it('shows loading state while analyzing', async () => {
    render(<AnalysisPanel content="Test content" />);

    // Fast-forward debounce timer
    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('displays analysis results after loading', async () => {
    const handleAnalysisComplete = jest.fn();
    render(
      <AnalysisPanel
        content="Test content with multiple sentences. This is a test."
        onAnalysisComplete={handleAnalysisComplete}
      />
    );

    // Fast-forward debounce timer
    act(() => {
      jest.advanceTimersByTime(1000);
    });

    // Fast-forward analysis delay
    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => {
      expect(screen.getByText(/Readability Score:/)).toBeInTheDocument();
      expect(screen.getByText(/Style Analysis/)).toBeInTheDocument();
      expect(screen.getByText(/Structure/)).toBeInTheDocument();
      expect(screen.getByText(/Suggestions/)).toBeInTheDocument();
    });

    expect(handleAnalysisComplete).toHaveBeenCalled();
  });

  it('shows feedback based on analysis results', async () => {
    render(
      <AnalysisPanel content="This is a test content with some text to analyze. It includes multiple sentences and should trigger some feedback." />
    );

    // Fast-forward all timers
    act(() => {
      jest.advanceTimersByTime(1500);
    });

    await waitFor(() => {
      expect(screen.getByText('Structure analysis')).toBeInTheDocument();
      expect(screen.getByText('Emotional tone')).toBeInTheDocument();
    });
  });

  it('updates analysis when content changes', async () => {
    const { rerender } = render(<AnalysisPanel content="Initial content" />);

    // Fast-forward initial analysis
    act(() => {
      jest.advanceTimersByTime(1500);
    });

    await waitFor(() => {
      expect(screen.getByText(/Readability Score:/)).toBeInTheDocument();
    });

    // Update content
    rerender(<AnalysisPanel content="Updated content with new text" />);

    // Fast-forward debounce and analysis
    act(() => {
      jest.advanceTimersByTime(1500);
    });

    await waitFor(() => {
      expect(screen.getByText(/Paragraphs: 1/)).toBeInTheDocument();
      expect(screen.getByText(/Sentences: 1/)).toBeInTheDocument();
    });
  });

  it('handles analysis errors gracefully', async () => {
    // Mock console.error to prevent error logging
    const consoleSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    // Mock analyzeText to throw an error
    jest.mock('./AnalysisPanel', () => ({
      analyzeText: () => Promise.reject(new Error('Analysis failed')),
    }));

    render(<AnalysisPanel content="Test content" />);

    // Fast-forward all timers
    act(() => {
      jest.advanceTimersByTime(1500);
    });

    await waitFor(() => {
      expect(screen.getByText('Analysis failed')).toBeInTheDocument();
      expect(screen.getByText('Please try again later')).toBeInTheDocument();
    });

    consoleSpy.mockRestore();
  });

  it('debounces analysis calls', async () => {
    const handleAnalysisComplete = jest.fn();
    const { rerender } = render(
      <AnalysisPanel
        content="Initial content"
        onAnalysisComplete={handleAnalysisComplete}
      />
    );

    // Multiple rapid content updates
    rerender(
      <AnalysisPanel
        content="Update 1"
        onAnalysisComplete={handleAnalysisComplete}
      />
    );
    rerender(
      <AnalysisPanel
        content="Update 2"
        onAnalysisComplete={handleAnalysisComplete}
      />
    );
    rerender(
      <AnalysisPanel
        content="Final update"
        onAnalysisComplete={handleAnalysisComplete}
      />
    );

    // Fast-forward less than debounce time
    act(() => {
      jest.advanceTimersByTime(500);
    });

    // Analysis should not have been called yet
    expect(handleAnalysisComplete).not.toHaveBeenCalled();

    // Fast-forward past debounce time
    act(() => {
      jest.advanceTimersByTime(1000);
    });

    // Fast-forward analysis delay
    act(() => {
      jest.advanceTimersByTime(500);
    });

    // Analysis should have been called once with the final content
    await waitFor(() => {
      expect(handleAnalysisComplete).toHaveBeenCalledTimes(1);
    });
  });
});
