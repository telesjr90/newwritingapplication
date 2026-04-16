import { act, fireEvent, render, screen } from '../utils/test-utils';
;
import '@testing-library/jest-dom';
import { ThemeAnalysis } from '../../components/analysis/ThemeAnalysis';

// Mock theme analysis service
jest.mock('../../services/themeAnalysisService', () => ({
  analyzeThemes: jest.fn().mockImplementation((text) => Promise.resolve({
    themes: [
      {
        name: 'Redemption',
        confidence: 0.92,
        occurrences: 15,
        context: [
          { text: 'seeking forgiveness', sentiment: 0.8 },
          { text: 'personal growth', sentiment: 0.7 }
        ],
        relatedThemes: ['Growth', 'Morality']
      },
      {
        name: 'Family',
        confidence: 0.85,
        occurrences: 12,
        context: [
          { text: 'family bonds', sentiment: 0.9 },
          { text: 'generational conflict', sentiment: -0.4 }
        ],
        relatedThemes: ['Relationships', 'Tradition']
      }
    ],
    metadata: {
      dominantTheme: 'Redemption',
      themeCount: 2,
      averageConfidence: 0.885,
      sentimentDistribution: {
        positive: 0.75,
        neutral: 0.15,
        negative: 0.10
      }
    }
  }))
}));

describe('ThemeAnalysis Component', () => {
  const mockOnAnalysisComplete = jest.fn();
  
  beforeEach(() => {
    mockOnAnalysisComplete.mockClear();
  });

  test('renders theme analysis component', () => {
    render(<ThemeAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    expect(screen.getByTestId('theme-analysis')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter text to analyze/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /analyze/i })).toBeInTheDocument();
  });

  test('performs theme analysis when clicking analyze button', async () => {
    render(<ThemeAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const input = screen.getByPlaceholderText(/enter text to analyze/i);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.change(input, { target: { value: 'The story explores themes of redemption and family bonds.' } });
    fireEvent.click(analyzeButton);

    await act(async () => {
      await screen.findByText(/redemption/i);
    });

    expect(screen.getByText(/redemption/i)).toBeInTheDocument();
    expect(screen.getByText(/family/i)).toBeInTheDocument();
    expect(screen.getByText(/seeking forgiveness/i)).toBeInTheDocument();
    expect(screen.getByText(/family bonds/i)).toBeInTheDocument();
    expect(screen.getByText(/92%/i)).toBeInTheDocument();
    expect(screen.getByText(/85%/i)).toBeInTheDocument();

    expect(mockOnAnalysisComplete).toHaveBeenCalledWith({
      themes: [
        {
          name: 'Redemption',
          confidence: 0.92,
          occurrences: 15,
          context: [
            { text: 'seeking forgiveness', sentiment: 0.8 },
            { text: 'personal growth', sentiment: 0.7 }
          ],
          relatedThemes: ['Growth', 'Morality']
        },
        {
          name: 'Family',
          confidence: 0.85,
          occurrences: 12,
          context: [
            { text: 'family bonds', sentiment: 0.9 },
            { text: 'generational conflict', sentiment: -0.4 }
          ],
          relatedThemes: ['Relationships', 'Tradition']
        }
      ],
      metadata: {
        dominantTheme: 'Redemption',
        themeCount: 2,
        averageConfidence: 0.885,
        sentimentDistribution: {
          positive: 0.75,
          neutral: 0.15,
          negative: 0.10
        }
      }
    });
  });

  test('handles empty input', async () => {
    render(<ThemeAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.click(analyzeButton);

    expect(screen.getByText(/please enter text to analyze/i)).toBeInTheDocument();
    expect(mockOnAnalysisComplete).not.toHaveBeenCalled();
  });

  test('handles analysis error', async () => {
    const mockAnalyzeThemes = jest.spyOn(require('../../services/themeAnalysisService'), 'analyzeThemes');
    mockAnalyzeThemes.mockRejectedValueOnce(new Error('Analysis failed'));

    render(<ThemeAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const input = screen.getByPlaceholderText(/enter text to analyze/i);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.change(input, { target: { value: 'Test text' } });
    fireEvent.click(analyzeButton);

    await act(async () => {
      await screen.findByText(/error: analysis failed/i);
    });

    expect(screen.getByText(/error: analysis failed/i)).toBeInTheDocument();
    expect(mockOnAnalysisComplete).not.toHaveBeenCalled();
  });

  test('shows loading state during analysis', async () => {
    render(<ThemeAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const input = screen.getByPlaceholderText(/enter text to analyze/i);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.change(input, { target: { value: 'Test text' } });
    fireEvent.click(analyzeButton);

    expect(screen.getByText(/analyzing.../i)).toBeInTheDocument();
    expect(analyzeButton).toBeDisabled();

    await act(async () => {
      await screen.findByText(/redemption/i);
    });

    expect(screen.queryByText(/analyzing.../i)).not.toBeInTheDocument();
    expect(analyzeButton).not.toBeDisabled();
  });

  test('displays theme distribution chart', async () => {
    render(<ThemeAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const input = screen.getByPlaceholderText(/enter text to analyze/i);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.change(input, { target: { value: 'Test text' } });
    fireEvent.click(analyzeButton);

    await act(async () => {
      await screen.findByTestId('theme-distribution-chart');
    });

    expect(screen.getByTestId('theme-distribution-chart')).toBeInTheDocument();
    expect(screen.getByText(/dominant theme: redemption/i)).toBeInTheDocument();
  });

  test('displays sentiment distribution', async () => {
    render(<ThemeAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const input = screen.getByPlaceholderText(/enter text to analyze/i);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.change(input, { target: { value: 'Test text' } });
    fireEvent.click(analyzeButton);

    await act(async () => {
      await screen.findByTestId('sentiment-distribution');
    });

    expect(screen.getByTestId('sentiment-distribution')).toBeInTheDocument();
    expect(screen.getByText(/75% positive/i)).toBeInTheDocument();
    expect(screen.getByText(/15% neutral/i)).toBeInTheDocument();
    expect(screen.getByText(/10% negative/i)).toBeInTheDocument();
  });
}); 