import { fireEvent, render, screen, waitFor } from '../utils/test-utils';
;
import '@testing-library/jest-dom';
import { TextAnalysis } from '../../components/analysis/TextAnalysis';

// Mock analysis service
jest.mock('../../services/analysisService', () => ({
  analyzeText: jest.fn().mockImplementation((text) => Promise.resolve({
    sentiment: {
      score: 0.8,
      label: 'positive'
    },
    entities: [
      { text: 'John', type: 'PERSON', confidence: 0.95 },
      { text: 'New York', type: 'LOCATION', confidence: 0.92 }
    ],
    keywords: [
      { text: 'meeting', relevance: 0.85 },
      { text: 'project', relevance: 0.75 }
    ],
    themes: [
      { name: 'business', confidence: 0.88 },
      { name: 'planning', confidence: 0.72 }
    ]
  }))
}));

describe('TextAnalysis Component', () => {
  const mockOnAnalysisComplete = jest.fn();
  
  beforeEach(() => {
    mockOnAnalysisComplete.mockClear();
  });

  test('renders text analysis component', () => {
    render(<TextAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    expect(screen.getByTestId('text-analysis')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter text to analyze/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /analyze/i })).toBeInTheDocument();
  });

  test('performs text analysis when clicking analyze button', async () => {
    render(<TextAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const input = screen.getByPlaceholderText(/enter text to analyze/i);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.change(input, { target: { value: 'John had a meeting in New York about the project.' } });
    fireEvent.click(analyzeButton);

    await waitFor(() => {
      expect(screen.getByText(/sentiment score: 0.8/i)).toBeInTheDocument();
      expect(screen.getByText(/positive/i)).toBeInTheDocument();
      expect(screen.getByText(/john/i)).toBeInTheDocument();
      expect(screen.getByText(/new york/i)).toBeInTheDocument();
      expect(screen.getByText(/meeting/i)).toBeInTheDocument();
      expect(screen.getByText(/project/i)).toBeInTheDocument();
      expect(screen.getByText(/business/i)).toBeInTheDocument();
      expect(screen.getByText(/planning/i)).toBeInTheDocument();
    });

    expect(mockOnAnalysisComplete).toHaveBeenCalledWith({
      sentiment: {
        score: 0.8,
        label: 'positive'
      },
      entities: [
        { text: 'John', type: 'PERSON', confidence: 0.95 },
        { text: 'New York', type: 'LOCATION', confidence: 0.92 }
      ],
      keywords: [
        { text: 'meeting', relevance: 0.85 },
        { text: 'project', relevance: 0.75 }
      ],
      themes: [
        { name: 'business', confidence: 0.88 },
        { name: 'planning', confidence: 0.72 }
      ]
    });
  });

  test('handles empty input', async () => {
    render(<TextAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.click(analyzeButton);

    expect(screen.getByText(/please enter text to analyze/i)).toBeInTheDocument();
    expect(mockOnAnalysisComplete).not.toHaveBeenCalled();
  });

  test('handles analysis error', async () => {
    const mockAnalyzeText = jest.spyOn(require('../../services/analysisService'), 'analyzeText');
    mockAnalyzeText.mockRejectedValueOnce(new Error('Analysis failed'));

    render(<TextAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const input = screen.getByPlaceholderText(/enter text to analyze/i);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.change(input, { target: { value: 'Test text' } });
    fireEvent.click(analyzeButton);

    await waitFor(() => {
      expect(screen.getByText(/error: analysis failed/i)).toBeInTheDocument();
    });

    expect(mockOnAnalysisComplete).not.toHaveBeenCalled();
  });

  test('shows loading state during analysis', async () => {
    render(<TextAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const input = screen.getByPlaceholderText(/enter text to analyze/i);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.change(input, { target: { value: 'Test text' } });
    fireEvent.click(analyzeButton);

    expect(screen.getByText(/analyzing.../i)).toBeInTheDocument();
    expect(analyzeButton).toBeDisabled();

    await waitFor(() => {
      expect(screen.queryByText(/analyzing.../i)).not.toBeInTheDocument();
      expect(analyzeButton).not.toBeDisabled();
    });
  });
}); 