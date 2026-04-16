import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { analysisService } from '../../../services/analysis/AnalysisService';
import { AnalysisVisualization } from '../AnalysisVisualization';

// Mock dependencies
jest.mock('../../../services/analysis/AnalysisService');
jest.mock('../../CharacterNetwork/CharacterNetworkVisualization', () => ({
  CharacterNetworkVisualization: () => <div data-testid="character-network">Character Network</div>,
}));
jest.mock('../../ThemeProgression/ThemeProgressionVisualization', () => ({
  ThemeProgressionVisualization: () => <div data-testid="theme-progression">Theme Progression</div>,
}));

describe('AnalysisVisualization', () => {
  const mockDocumentId = 'test-doc-1';
  const mockContent = 'Test content';
  const mockAnalysisResult = {
    characters: {
      nodes: [
        { id: '1', label: 'Character 1', type: 'protagonist' },
        { id: '2', label: 'Character 2', type: 'antagonist' },
      ],
      relationships: [{ source: '1', target: '2', type: 'conflict', strength: 0.8 }],
    },
    themes: {
      themes: {
        theme1: {
          strength: 0.7,
          occurrences: [{ position: 0, context: 'context' }],
          relatedThemes: ['theme2'],
        },
      },
      progression: [{ position: 0, themes: { theme1: 0.7 } }],
    },
    relationships: {
      matrix: [
        [0, 0.8],
        [0.8, 0],
      ],
      types: { '1-2': 'conflict' },
      strength: { '1-2': 0.8 },
    },
    metrics: {
      readability: 80,
      complexity: 60,
      coherence: 75,
      engagement: 85,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock the EventEmitter methods
    (analysisService.on as jest.Mock).mockImplementation((event, callback) => {
      if (event === 'progress') {
        callback({ stage: 'initial', progress: 50, message: 'Analyzing...' });
      }
    });
    (analysisService.removeListener as jest.Mock).mockImplementation(() => {});
  });

  it('should show loading state initially', () => {
    (analysisService.analyze as jest.Mock).mockImplementation(() => new Promise(() => {}));

    render(<AnalysisVisualization documentId={mockDocumentId} content={mockContent} />);

    expect(screen.getByText(/analyzing/i)).toBeInTheDocument();
    expect(screen.getByText(/50%/)).toBeInTheDocument();
  });

  it('should show analysis results when complete', async () => {
    (analysisService.analyze as jest.Mock).mockResolvedValue(mockAnalysisResult);

    render(<AnalysisVisualization documentId={mockDocumentId} content={mockContent} />);

    await waitFor(() => {
      expect(screen.getByText('Character Network')).toBeInTheDocument();
    });

    expect(screen.getByRole('tablist')).toBeInTheDocument();
    expect(screen.getByText('Theme Progression')).toBeInTheDocument();
  });

  it('should handle analysis errors', async () => {
    const error = new Error('Analysis failed');
    (analysisService.analyze as jest.Mock).mockRejectedValue(error);

    render(<AnalysisVisualization documentId={mockDocumentId} content={mockContent} />);

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
      expect(screen.getByText(/analysis failed/i)).toBeInTheDocument();
    });
  });

  it('should switch between tabs', async () => {
    (analysisService.analyze as jest.Mock).mockResolvedValue(mockAnalysisResult);

    render(<AnalysisVisualization documentId={mockDocumentId} content={mockContent} />);

    await waitFor(() => {
      expect(screen.getByText('Character Network')).toBeInTheDocument();
    });

    // Switch to Theme Progression tab
    const themeTab = screen.getByRole('tab', { name: /theme progression/i });
    await userEvent.click(themeTab);
    expect(screen.getByTestId('theme-progression')).toBeVisible();

    // Switch to Metrics tab
    const metricsTab = screen.getByRole('tab', { name: /metrics/i });
    await userEvent.click(metricsTab);
    expect(screen.getByText('Analysis Metrics')).toBeVisible();
    expect(screen.getByText('80.0')).toBeVisible(); // Readability score
  });

  it('should call onAnalysisComplete callback', async () => {
    const onAnalysisComplete = jest.fn();
    (analysisService.analyze as jest.Mock).mockResolvedValue(mockAnalysisResult);

    render(
      <AnalysisVisualization
        documentId={mockDocumentId}
        content={mockContent}
        onAnalysisComplete={onAnalysisComplete}
      />
    );

    await waitFor(() => {
      expect(onAnalysisComplete).toHaveBeenCalledWith(mockAnalysisResult);
    });
  });

  it('should cleanup event listeners on unmount', () => {
    const { unmount } = render(
      <AnalysisVisualization documentId={mockDocumentId} content={mockContent} />
    );

    unmount();

    expect(analysisService.removeListener).toHaveBeenCalledWith('progress', expect.any(Function));
  });

  it('should display all metric scores', async () => {
    (analysisService.analyze as jest.Mock).mockResolvedValue(mockAnalysisResult);

    render(<AnalysisVisualization documentId={mockDocumentId} content={mockContent} />);

    // Switch to Metrics tab
    await waitFor(() => {
      const metricsTab = screen.getByRole('tab', { name: /metrics/i });
      userEvent.click(metricsTab);
    });

    expect(screen.getByText('80.0')).toBeVisible(); // Readability
    expect(screen.getByText('60.0')).toBeVisible(); // Complexity
    expect(screen.getByText('75.0')).toBeVisible(); // Coherence
    expect(screen.getByText('85.0')).toBeVisible(); // Engagement
  });
});
