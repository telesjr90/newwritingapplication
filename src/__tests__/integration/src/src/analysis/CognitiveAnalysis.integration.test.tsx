import { fireEvent, render, screen, waitFor } from '../core/test-utils';
import React from 'react';
;
import { AnalysisProvider } from '../../../contexts/AnalysisContext';
import { CognitiveAnalysisView } from '../../../components/analysis/CognitiveAnalysisView';
import { analysisService } from '../../../services/analysisService';

// Mock the analysis service
jest.mock('../../../services/analysisService');

describe('Cognitive Analysis Integration', () => {
  const mockAnalysis = {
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
    (analysisService.analyzeCognitive as jest.Mock).mockResolvedValue(mockAnalysis);
  });

  it('performs full cognitive analysis workflow', async () => {
    render(
      <AnalysisProvider>
        <CognitiveAnalysisView />
      </AnalysisProvider>
    );

    // Initial loading state
    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    // Wait for analysis to complete
    await waitFor(() => {
      expect(screen.getByText('Pattern 1')).toBeInTheDocument();
    });

    // Verify all components are rendered with data
    expect(screen.getByTestId('pattern-chart')).toBeInTheDocument();
    expect(screen.getByTestId('bias-gauge')).toBeInTheDocument();
    expect(screen.getByTestId('heuristics-chart')).toBeInTheDocument();

    // Test interactions
    fireEvent.click(screen.getByText('Pattern 1'));
    
    await waitFor(() => {
      expect(screen.getByText(/strength: 0.8/i)).toBeInTheDocument();
    });
  });

  it('handles analysis errors gracefully', async () => {
    const error = new Error('Analysis failed');
    (analysisService.analyzeCognitive as jest.Mock).mockRejectedValue(error);

    render(
      <AnalysisProvider>
        <CognitiveAnalysisView />
      </AnalysisProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });
}); 