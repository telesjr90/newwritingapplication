import { fireEvent, render, screen, waitFor } from 'utils/test-utils';
import React from 'react';
;
import { AnalysisPipeline } from '../components/AnalysisPipeline';

const mockText = 'Sample text for analysis';
const mockAnalyzeText = jest.fn();
const mockAnalyzeCharacters = jest.fn();
const mockDetectThemes = jest.fn();
const mockGetMetrics = jest.fn();

describe('AnalysisPipeline Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders analysis pipeline component', () => {
    render(
      <AnalysisPipeline
        text={mockText}
        onAnalyzeText={mockAnalyzeText}
        onAnalyzeCharacters={mockAnalyzeCharacters}
        onDetectThemes={mockDetectThemes}
        onGetMetrics={mockGetMetrics}
      />
    );

    expect(screen.getByText(/text analysis/i)).toBeInTheDocument();
    expect(screen.getByText(/character analysis/i)).toBeInTheDocument();
    expect(screen.getByText(/theme detection/i)).toBeInTheDocument();
    expect(screen.getByText(/performance metrics/i)).toBeInTheDocument();
  });

  test('executes analysis pipeline in correct order', async () => {
    render(
      <AnalysisPipeline
        text={mockText}
        onAnalyzeText={mockAnalyzeText}
        onAnalyzeCharacters={mockAnalyzeCharacters}
        onDetectThemes={mockDetectThemes}
        onGetMetrics={mockGetMetrics}
      />
    );

    const startButton = screen.getByRole('button', { name: /start analysis/i });
    fireEvent.click(startButton);

    await waitFor(() => {
      expect(mockAnalyzeText).toHaveBeenCalledWith(mockText);
    });

    await waitFor(() => {
      expect(mockAnalyzeCharacters).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(mockDetectThemes).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(mockGetMetrics).toHaveBeenCalled();
    });

    expect(mockAnalyzeText).toHaveBeenCalledBefore(mockAnalyzeCharacters);
    expect(mockAnalyzeCharacters).toHaveBeenCalledBefore(mockDetectThemes);
    expect(mockDetectThemes).toHaveBeenCalledBefore(mockGetMetrics);
  });

  test('handles analysis errors gracefully', async () => {
    const error = new Error('Analysis failed');
    mockAnalyzeText.mockRejectedValueOnce(error);

    render(
      <AnalysisPipeline
        text={mockText}
        onAnalyzeText={mockAnalyzeText}
        onAnalyzeCharacters={mockAnalyzeCharacters}
        onDetectThemes={mockDetectThemes}
        onGetMetrics={mockGetMetrics}
      />
    );

    const startButton = screen.getByRole('button', { name: /start analysis/i });
    fireEvent.click(startButton);

    await waitFor(() => {
      expect(screen.getByText(/analysis failed/i)).toBeInTheDocument();
    });

    expect(mockAnalyzeCharacters).not.toHaveBeenCalled();
    expect(mockDetectThemes).not.toHaveBeenCalled();
    expect(mockGetMetrics).not.toHaveBeenCalled();
  });

  test('shows progress during analysis', async () => {
    mockAnalyzeText.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
    mockAnalyzeCharacters.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
    mockDetectThemes.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
    mockGetMetrics.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

    render(
      <AnalysisPipeline
        text={mockText}
        onAnalyzeText={mockAnalyzeText}
        onAnalyzeCharacters={mockAnalyzeCharacters}
        onDetectThemes={mockDetectThemes}
        onGetMetrics={mockGetMetrics}
      />
    );

    const startButton = screen.getByRole('button', { name: /start analysis/i });
    fireEvent.click(startButton);

    await waitFor(() => {
      expect(screen.getByText(/analyzing text/i)).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText(/analyzing characters/i)).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText(/detecting themes/i)).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText(/calculating metrics/i)).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText(/analysis complete/i)).toBeInTheDocument();
    });
  });
}); 