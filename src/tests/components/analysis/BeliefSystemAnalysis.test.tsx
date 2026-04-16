import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BeliefSystemAnalysis } from '../../../components/analysis/BeliefSystemAnalysis';
import { useBeliefSystem } from '../../../contexts/AnalysisContext';
import { monitoring } from '../../../services/monitoring';

// Mock dependencies
jest.mock('../../../contexts/AnalysisContext');
jest.mock('../../../services/monitoring');

const mockBeliefSystem = {
  nodes: [
    { id: '1', label: 'Core Belief', type: 'core', confidence: 0.8, impact: 0.9, evidence: [] }
  ],
  edges: [],
  patterns: [],
  metrics: {
    coherence: 0.8,
    stability: 0.7,
    impact: 0.9,
    evidence: 0.6,
    confidence: 0.8
  }
};

describe('BeliefSystemAnalysis', () => {
  beforeEach(() => {
    (useBeliefSystem as jest.Mock).mockReturnValue({
      beliefSystem: mockBeliefSystem,
      loading: false,
      error: null
    });
  });

  it('renders loading state correctly', () => {
    (useBeliefSystem as jest.Mock).mockReturnValue({
      loading: true,
      error: null
    });

    render(<BeliefSystemAnalysis />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders error state correctly', () => {
    (useBeliefSystem as jest.Mock).mockReturnValue({
      loading: false,
      error: new Error('Test error')
    });

    render(<BeliefSystemAnalysis />);
    expect(screen.getByText(/Test error/)).toBeInTheDocument();
  });

  it('handles node selection correctly', () => {
    render(<BeliefSystemAnalysis />);
    
    // Simulate node selection
    const node = screen.getByText('Core Belief');
    fireEvent.click(node);

    expect(monitoring.logEvent).toHaveBeenCalledWith(
      'belief_node_selected',
      expect.any(Object)
    );
  });

  it('applies custom className correctly', () => {
    render(<BeliefSystemAnalysis className="custom-class" />);
    expect(screen.getByTestId('belief-system-analysis')).toHaveClass('custom-class');
  });
}); 