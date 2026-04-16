import React from 'react';
import { render, screen, fireEvent, waitFor } from '../test-utils';
import { AnalysisProvider } from '../../contexts/AnalysisContext';
import { AnalysisController } from '../../components/analysis/AnalysisController';
import { BeliefSystemAnalysisView } from '../../components/analysis/BeliefSystemAnalysisView';
import { analyzeText } from '../../services/analysisService';
import { errorService } from '../../services/errorService';

// Mock services
jest.mock('../../services/analysisService');
jest.mock('../../services/errorService');

const mockAnalyzeText = analyzeText as jest.MockedFunction<typeof analyzeText>;

describe('Analysis Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Analysis Flow', () => {
    it('handles successful analysis flow', async () => {
      const mockResult = {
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
          core: ['test'],
          hierarchy: ['primary'],
          alignment: {
            beliefAlignment: 0.8,
            behaviorAlignment: 0.7,
            decisionAlignment: 0.9
          }
        }
      };

      mockAnalyzeText.mockResolvedValueOnce(mockResult);

      render(
        <AnalysisProvider>
          <AnalysisController />
          <BeliefSystemAnalysisView />
        </AnalysisProvider>
      );

      // Initial state
      expect(screen.getByPlaceholderText(/enter text/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /analyze/i })).toBeDisabled();

      // Enter text
      fireEvent.change(screen.getByPlaceholderText(/enter text/i), {
        target: { value: 'Test content for analysis' }
      });

      // Button should be enabled
      const analyzeButton = screen.getByRole('button', { name: /analyze/i });
      expect(analyzeButton).toBeEnabled();

      // Trigger analysis
      fireEvent.click(analyzeButton);

      // Should show loading state
      expect(screen.getByRole('progressbar')).toBeInTheDocument();

      // Wait for results
      await waitFor(() => {
        expect(screen.getByText('Test Belief')).toBeInTheDocument();
      });

      // Verify service calls
      expect(mockAnalyzeText).toHaveBeenCalledWith('Test content for analysis');
    });

    it('handles analysis errors correctly', async () => {
      const mockError = new Error('Analysis failed');
      mockAnalyzeText.mockRejectedValueOnce(mockError);

      render(
        <AnalysisProvider>
          <AnalysisController />
          <BeliefSystemAnalysisView />
        </AnalysisProvider>
      );

      // Enter text and trigger analysis
      fireEvent.change(screen.getByPlaceholderText(/enter text/i), {
        target: { value: 'Test content' }
      });
      fireEvent.click(screen.getByRole('button', { name: /analyze/i }));

      // Wait for error display
      await waitFor(() => {
        expect(screen.getByText(/analysis failed/i)).toBeInTheDocument();
      });

      // Verify error logging
      expect(errorService.logError).toHaveBeenCalledWith(
        expect.any(Error),
        expect.any(Object)
      );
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
      fireEvent.change(screen.getByPlaceholderText(/enter text/i), {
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
  });

  describe('Error Boundary Integration', () => {
    it('recovers from component errors', async () => {
      mockAnalyzeText.mockImplementationOnce(() => {
        throw new Error('Component Error');
      });

      render(
        <AnalysisProvider>
          <AnalysisController />
          <BeliefSystemAnalysisView />
        </AnalysisProvider>
      );

      // Trigger analysis
      fireEvent.change(screen.getByPlaceholderText(/enter text/i), {
        target: { value: 'Test content' }
      });
      fireEvent.click(screen.getByRole('button', { name: /analyze/i }));

      // Wait for error boundary
      await waitFor(() => {
        expect(screen.getByText(/component error/i)).toBeInTheDocument();
      });

      // Verify retry mechanism
      const retryButton = screen.getByText(/try again/i);
      expect(retryButton).toBeInTheDocument();

      // Setup success case for retry
      mockAnalyzeText.mockResolvedValueOnce({
        hierarchy: {
          core: { fundamentalBeliefs: [], weight: 0, stability: 0 },
          supporting: { beliefs: [], connections: [], flexibility: 0 }
        },
        networks: [],
        conflicts: [],
        values: {
          core: [],
          hierarchy: [],
          alignment: { beliefAlignment: 0, behaviorAlignment: 0, decisionAlignment: 0 }
        }
      });

      // Retry
      fireEvent.click(retryButton);

      // Verify recovery
      await waitFor(() => {
        expect(screen.queryByText(/component error/i)).not.toBeInTheDocument();
      });
    });
  });
}); 