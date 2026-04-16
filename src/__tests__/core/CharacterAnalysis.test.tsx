import { act, fireEvent, render, screen } from '../utils/test-utils';
;
import '@testing-library/jest-dom';
import { CharacterAnalysis } from '../../components/analysis/CharacterAnalysis';

// Mock character analysis service
jest.mock('../../services/characterAnalysisService', () => ({
  analyzeCharacters: jest.fn().mockImplementation((text) => Promise.resolve({
    characters: [
      {
        name: 'John Smith',
        mentions: 12,
        traits: [
          { name: 'determined', confidence: 0.85 },
          { name: 'intelligent', confidence: 0.78 }
        ],
        relationships: [
          { character: 'Mary Johnson', type: 'colleague', strength: 0.75 },
          { character: 'David Wilson', type: 'friend', strength: 0.90 }
        ],
        arc: {
          development: 0.65,
          consistency: 0.82,
          complexity: 0.70
        }
      },
      {
        name: 'Mary Johnson',
        mentions: 8,
        traits: [
          { name: 'compassionate', confidence: 0.92 },
          { name: 'resourceful', confidence: 0.83 }
        ],
        relationships: [
          { character: 'John Smith', type: 'colleague', strength: 0.75 },
          { character: 'Sarah Brown', type: 'mentor', strength: 0.88 }
        ],
        arc: {
          development: 0.58,
          consistency: 0.75,
          complexity: 0.62
        }
      }
    ],
    metadata: {
      totalCharacters: 2,
      averageComplexity: 0.66,
      relationshipDensity: 0.80,
      confidence: 0.85
    }
  }))
}));

describe('CharacterAnalysis Component', () => {
  const mockOnAnalysisComplete = jest.fn();
  
  beforeEach(() => {
    mockOnAnalysisComplete.mockClear();
  });

  test('renders character analysis component', () => {
    render(<CharacterAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    expect(screen.getByTestId('character-analysis')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter text to analyze/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /analyze/i })).toBeInTheDocument();
  });

  test('performs character analysis when clicking analyze button', async () => {
    render(<CharacterAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const input = screen.getByPlaceholderText(/enter text to analyze/i);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.change(input, { target: { value: 'John Smith worked with Mary Johnson on the project.' } });
    fireEvent.click(analyzeButton);

    await act(async () => {
      await screen.findByText(/john smith/i);
    });

    expect(screen.getByText(/john smith/i)).toBeInTheDocument();
    expect(screen.getByText(/mary johnson/i)).toBeInTheDocument();
    expect(screen.getByText(/determined/i)).toBeInTheDocument();
    expect(screen.getByText(/compassionate/i)).toBeInTheDocument();
    expect(screen.getByText(/colleague/i)).toBeInTheDocument();

    expect(mockOnAnalysisComplete).toHaveBeenCalledWith({
      characters: [
        {
          name: 'John Smith',
          mentions: 12,
          traits: [
            { name: 'determined', confidence: 0.85 },
            { name: 'intelligent', confidence: 0.78 }
          ],
          relationships: [
            { character: 'Mary Johnson', type: 'colleague', strength: 0.75 },
            { character: 'David Wilson', type: 'friend', strength: 0.90 }
          ],
          arc: {
            development: 0.65,
            consistency: 0.82,
            complexity: 0.70
          }
        },
        {
          name: 'Mary Johnson',
          mentions: 8,
          traits: [
            { name: 'compassionate', confidence: 0.92 },
            { name: 'resourceful', confidence: 0.83 }
          ],
          relationships: [
            { character: 'John Smith', type: 'colleague', strength: 0.75 },
            { character: 'Sarah Brown', type: 'mentor', strength: 0.88 }
          ],
          arc: {
            development: 0.58,
            consistency: 0.75,
            complexity: 0.62
          }
        }
      ],
      metadata: {
        totalCharacters: 2,
        averageComplexity: 0.66,
        relationshipDensity: 0.80,
        confidence: 0.85
      }
    });
  });

  test('handles empty input', async () => {
    render(<CharacterAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.click(analyzeButton);

    expect(screen.getByText(/please enter text to analyze/i)).toBeInTheDocument();
    expect(mockOnAnalysisComplete).not.toHaveBeenCalled();
  });

  test('handles analysis error', async () => {
    const mockAnalyzeCharacters = jest.spyOn(require('../../services/characterAnalysisService'), 'analyzeCharacters');
    mockAnalyzeCharacters.mockRejectedValueOnce(new Error('Analysis failed'));

    render(<CharacterAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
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
    render(<CharacterAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const input = screen.getByPlaceholderText(/enter text to analyze/i);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.change(input, { target: { value: 'Test text' } });
    fireEvent.click(analyzeButton);

    expect(screen.getByText(/analyzing.../i)).toBeInTheDocument();
    expect(analyzeButton).toBeDisabled();

    await act(async () => {
      await screen.findByText(/john smith/i);
    });

    expect(screen.queryByText(/analyzing.../i)).not.toBeInTheDocument();
    expect(analyzeButton).not.toBeDisabled();
  });

  test('displays character relationships graph', async () => {
    render(<CharacterAnalysis onAnalysisComplete={mockOnAnalysisComplete} />);
    const input = screen.getByPlaceholderText(/enter text to analyze/i);
    const analyzeButton = screen.getByRole('button', { name: /analyze/i });

    fireEvent.change(input, { target: { value: 'Test text' } });
    fireEvent.click(analyzeButton);

    await act(async () => {
      await screen.findByTestId('character-graph');
    });

    expect(screen.getByTestId('character-graph')).toBeInTheDocument();
    expect(screen.getByText(/relationship density: 80%/i)).toBeInTheDocument();
  });
}); 