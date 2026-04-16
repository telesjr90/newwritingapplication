import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../test-utils';
import { BeliefSystemAnalysisView } from '../../components/analysis/BeliefSystemAnalysisView';
import { AnalysisProvider } from '../../contexts/AnalysisContext';
import { AnalysisController } from '../../components/analysis/AnalysisController';
import { analyzeText } from '../../services/analysisService';

// Mock the analysis service
jest.mock('../../services/analysisService');
const mockAnalyzeText = analyzeText as jest.MockedFunction<typeof analyzeText>;

describe('BeliefSystem Analysis Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Analysis Flow', () => {
    it('completes full analysis workflow', async () => {
      // Mock successful analysis
      mockAnalyzeText.mockResolvedValueOnce({
        hierarchy: {
          core: {
            fundamentalBeliefs: [
              { id: '1', content: 'Test Belief', strength: 0.8 }
            ],
            weight: 0.9,
            stability: 0.7
          },
          supporting: {
            beliefs: [],
            connections: [],
            flexibility: 0.5
          }
        },
        networks: [],
        conflicts: [],
        values: {
          core: [],
          hierarchy: [],
          alignment: {
            beliefAlignment: 0.8,
            behaviorAlignment: 0.7,
            decisionAlignment: 0.9
          }
        }
      });

      render(
        <AnalysisProvider>
          <AnalysisController />
          <BeliefSystemAnalysisView />
        </AnalysisProvider>
      );

      // Initial state
      expect(screen.getByText('No belief system analysis available')).toBeInTheDocument();

      // Enter text
      const textarea = screen.getByPlaceholderText(/enter text/i);
      fireEvent.change(textarea, {
        target: { value: 'Test content for analysis' }
      });

      // Start analysis
      const analyzeButton = screen.getByRole('button', { name: /analyze/i });
      fireEvent.click(analyzeButton);

      // Check loading state
      expect(screen.getByRole('progressbar')).toBeInTheDocument();

      // Wait for results
      await waitFor(() => {
        expect(screen.getByText('Test Belief')).toBeInTheDocument();
      });

      // Verify service calls
      expect(mockAnalyzeText).toHaveBeenCalledWith('Test content for analysis');
    });

    it('handles analysis errors gracefully', async () => {
      // Mock analysis failure
      const error = new Error('Analysis failed');
      mockAnalyzeText.mockRejectedValueOnce(error);

      render(
        <AnalysisProvider>
          <AnalysisController />
          <BeliefSystemAnalysisView />
        </AnalysisProvider>
      );

      // Start analysis
      const textarea = screen.getByPlaceholderText(/enter text/i);
      fireEvent.change(textarea, {
        target: { value: 'Test content' }
      });
      fireEvent.click(screen.getByRole('button', { name: /analyze/i }));

      // Wait for error display
      await waitFor(() => {
        expect(screen.getByText(/analysis failed/i)).toBeInTheDocument();
      });

      // Verify retry functionality
      const retryButton = screen.getByRole('button', { name: /try again/i });
      expect(retryButton).toBeInTheDocument();

      // Mock successful retry
      mockAnalyzeText.mockResolvedValueOnce({
        hierarchy: { core: { fundamentalBeliefs: [], weight: 0, stability: 0 },
        supporting: { beliefs: [], connections: [], flexibility: 0 } },
        networks: [],
        conflicts: [],
        values: {
          core: [],
          hierarchy: [],
          alignment: { beliefAlignment: 0, behaviorAlignment: 0, decisionAlignment: 0 }
        }
      });

      // Retry analysis
      fireEvent.click(retryButton);

      // Verify recovery
      await waitFor(() => {
        expect(screen.queryByText(/analysis failed/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('State Management', () => {
    it('maintains analysis state between components', async () => {
      const mockResult = {
        hierarchy: {
          core: {
            fundamentalBeliefs: [
              { id: '1', content: 'Shared State Test', strength: 0.8 }
            ],
            weight: 0.9,
            stability: 0.7
          },
          supporting: {
            beliefs: [],
            connections: [],
            flexibility: 0.5
          }
        },
        networks: [],
        conflicts: [],
        values: {
          core: [],
          hierarchy: [],
          alignment: {
            beliefAlignment: 0.8,
            behaviorAlignment: 0.7,
            decisionAlignment: 0.9
          }
        }
      };

      mockAnalyzeText.mockResolvedValueOnce(mockResult);

      const { rerender } = render(
        <AnalysisProvider>
          <AnalysisController />
          <BeliefSystemAnalysisView />
        </AnalysisProvider>
      );

      // Trigger analysis
      const textarea = screen.getByPlaceholderText(/enter text/i);
      fireEvent.change(textarea, {
        target: { value: 'Test content' }
      });
      fireEvent.click(screen.getByRole('button', { name: /analyze/i }));

      // Wait for results
      await waitFor(() => {
        expect(screen.getByText('Shared State Test')).toBeInTheDocument();
      });

      // Rerender and verify state persistence
      rerender(
        <AnalysisProvider>
          <BeliefSystemAnalysisView />
        </AnalysisProvider>
      );

      expect(screen.getByText('Shared State Test')).toBeInTheDocument();
    });

    it('updates UI when belief system changes', async () => {
      render(
        <AnalysisProvider>
          <AnalysisController />
          <BeliefSystemAnalysisView />
        </AnalysisProvider>
      );

      // Initial analysis
      mockAnalyzeText.mockResolvedValueOnce({
        hierarchy: {
          core: {
            fundamentalBeliefs: [{ id: '1', content: 'Initial Belief', strength: 0.8 }],
            weight: 0.9,
            stability: 0.7
          },
          supporting: { beliefs: [], connections: [], flexibility: 0.5 }
        },
        networks: [],
        conflicts: [],
        values: {
          core: [],
          hierarchy: [],
          alignment: { beliefAlignment: 0, behaviorAlignment: 0, decisionAlignment: 0 }
        }
      });

      // Start analysis
      fireEvent.change(screen.getByPlaceholderText(/enter text/i), {
        target: { value: 'Test content' }
      });
      fireEvent.click(screen.getByRole('button', { name: /analyze/i }));

      // Wait for initial results
      await waitFor(() => {
        expect(screen.getByText('Initial Belief')).toBeInTheDocument();
      });

      // Update belief system
      const updateButton = screen.getByRole('button', { name: /update/i });
      fireEvent.click(updateButton);

      // Verify UI updates
      await waitFor(() => {
        expect(screen.getByText('Updated Belief')).toBeInTheDocument();
      });
    });
  });
}); 