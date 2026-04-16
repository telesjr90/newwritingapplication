import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CognitiveAnalysisView } from '../../../components/analysis/CognitiveAnalysisView';
import { useBeliefSystem } from '../../../contexts/AnalysisContext';

// Mock the context hook
jest.mock('../../../contexts/AnalysisContext');
const mockUseBeliefSystem = useBeliefSystem as jest.MockedFunction<typeof useBeliefSystem>;

// Mock visualization components
jest.mock('../../../components/visualization/PatternChart', () => ({
  PatternChart: () => <div data-testid="pattern-chart">Pattern Chart</div>
}));

jest.mock('../../../components/visualization/BiasGauge', () => ({
  BiasGauge: () => <div data-testid="bias-gauge">Bias Gauge</div>
}));

jest.mock('../../../components/visualization/HeuristicsChart', () => ({
  HeuristicsChart: () => <div data-testid="heuristics-chart">Heuristics Chart</div>
}));

describe('CognitiveAnalysisView', () => {
  const mockCognitiveAnalysis = {
    patterns: [
      { id: '1', name: 'Pattern 1', strength: 0.8 }
    ],
    biases: [
      { id: '1', name: 'Bias 1', impact: 0.6 }
    ],
    heuristics: [
      { id: '1', name: 'Heuristic 1', confidence: 0.7 }
    ],
    metadata: {
      confidence: 0.85,
      analysisTime: 1.2
    }
  };

  beforeEach(() => {
    mockUseBeliefSystem.mockReturnValue({
      cognitiveAnalysis: mockCognitiveAnalysis,
      loading: false,
      error: null,
      updateCognitiveAnalysis: jest.fn()
    } as any);
  });

  it('renders all visualization components', () => {
    render(<CognitiveAnalysisView />);

    expect(screen.getByTestId('pattern-chart')).toBeInTheDocument();
    expect(screen.getByTestId('bias-gauge')).toBeInTheDocument();
    expect(screen.getByTestId('heuristics-chart')).toBeInTheDocument();
  });

  it('displays loading state', () => {
    mockUseBeliefSystem.mockReturnValue({
      cognitiveAnalysis: null,
      loading: true,
      error: null
    } as any);

    render(<CognitiveAnalysisView />);
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('displays error state', () => {
    mockUseBeliefSystem.mockReturnValue({
      cognitiveAnalysis: null,
      loading: false,
      error: new Error('Test error')
    } as any);

    render(<CognitiveAnalysisView />);
    expect(screen.getByText(/error/i)).toBeInTheDocument();
  });

  it('handles pattern selection', async () => {
    const mockUpdate = jest.fn();
    mockUseBeliefSystem.mockReturnValue({
      cognitiveAnalysis: mockCognitiveAnalysis,
      loading: false,
      error: null,
      updateCognitiveAnalysis: mockUpdate
    } as any);

    render(<CognitiveAnalysisView />);

    // Simulate pattern selection
    fireEvent.click(screen.getByText('Pattern 1'));

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith({
        selectedPattern: '1'
      });
    });
  });
}); 