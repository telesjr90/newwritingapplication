import React from 'react';
import { render, screen, waitFor, fireEvent } from '../../test-utils';
import { BeliefSystemAnalysisView } from '../../components/analysis/BeliefSystemAnalysisView';
import { AnalysisController } from '../../components/analysis/AnalysisController';
import { AnalysisProvider } from '../../contexts/AnalysisContext';
import { MonitoringProvider } from '../../contexts/MonitoringContext';
import { MockBeliefSystemAnalyzer } from '../helpers/beliefSystem';

// Mock the BeliefSystemAnalyzer
jest.mock('../../utils/beliefSystemAnalyzer', () => ({
  BeliefSystemAnalyzer: MockBeliefSystemAnalyzer
}));

describe('Belief System Integration', () => {
  const renderWithProviders = (ui: React.ReactElement) => {
    return render(
      <MonitoringProvider>
        <AnalysisProvider>
          {ui}
        </AnalysisProvider>
      </MonitoringProvider>
    );
  };

  describe('Integration with AnalysisController', () => {
    it('updates belief system analysis when new text is analyzed', async () => {
      renderWithProviders(
        <>
          <AnalysisController />
          <BeliefSystemAnalysisView />
        </>
      );

      // Find and fill the text input
      const textInput = screen.getByRole('textbox');
      fireEvent.change(textInput, { target: { value: 'Test story content' } });

      // Trigger analysis
      const analyzeButton = screen.getByRole('button', { name: /analyze/i });
      fireEvent.click(analyzeButton);

      // Wait for analysis results
      await waitFor(() => {
        expect(screen.getByText('Core Belief 1')).toBeInTheDocument();
        expect(screen.getByText('Supporting Belief 1')).toBeInTheDocument();
      });
    });

    it('shows loading states in both components during analysis', async () => {
      renderWithProviders(
        <>
          <AnalysisController />
          <BeliefSystemAnalysisView />
        </>
      );

      // Start analysis
      const analyzeButton = screen.getByRole('button', { name: /analyze/i });
      fireEvent.click(analyzeButton);

      // Check both components show loading state
      expect(screen.getAllByRole('progressbar')).toHaveLength(2);
    });
  });

  describe('Integration with Monitoring', () => {
    it('logs analysis events to monitoring system', async () => {
      const mockLog = jest.fn();
      jest.spyOn(console, 'log').mockImplementation(mockLog);

      renderWithProviders(
        <>
          <AnalysisController />
          <BeliefSystemAnalysisView />
        </>
      );

      // Trigger analysis
      const analyzeButton = screen.getByRole('button', { name: /analyze/i });
      fireEvent.click(analyzeButton);

      await waitFor(() => {
        expect(mockLog).toHaveBeenCalledWith(
          expect.stringContaining('Belief system analysis started')
        );
      });
    });
  });

  describe('Integration with Error Handling', () => {
    it('shows error states consistently across components', async () => {
      // Mock an error in the analyzer
      const mockError = new Error('Analysis failed');
      jest.spyOn(MockBeliefSystemAnalyzer.prototype, 'analyzeBeliefSystem')
        .mockRejectedValueOnce(mockError);

      renderWithProviders(
        <>
          <AnalysisController />
          <BeliefSystemAnalysisView />
        </>
      );

      // Trigger analysis
      const analyzeButton = screen.getByRole('button', { name: /analyze/i });
      fireEvent.click(analyzeButton);

      // Check error display in both components
      await waitFor(() => {
        const errorMessages = screen.getAllByText(/analysis failed/i);
        expect(errorMessages).toHaveLength(2);
      });
    });
  });

  describe('Integration with State Updates', () => {
    it('updates all dependent components when belief system changes', async () => {
      const { rerender } = renderWithProviders(
        <>
          <AnalysisController />
          <BeliefSystemAnalysisView />
        </>
      );

      // Trigger initial analysis
      const analyzeButton = screen.getByRole('button', { name: /analyze/i });
      fireEvent.click(analyzeButton);

      // Wait for initial results
      await waitFor(() => {
        expect(screen.getByText('Core Belief 1')).toBeInTheDocument();
      });

      // Mock a state update
      const updatedMock = {
        ...MockBeliefSystemAnalyzer.prototype.analyzeBeliefSystem(),
        hierarchy: {
          ...MockBeliefSystemAnalyzer.prototype.analyzeBeliefSystem().hierarchy,
          core: {
            fundamentalBeliefs: [
              { id: '1', content: 'Updated Core Belief', strength: 0.9 }
            ],
            weight: 0.9,
            stability: 0.7
          }
        }
      };

      jest.spyOn(MockBeliefSystemAnalyzer.prototype, 'analyzeBeliefSystem')
        .mockResolvedValueOnce(updatedMock);

      // Trigger re-analysis
      fireEvent.click(analyzeButton);

      // Check all components update
      await waitFor(() => {
        expect(screen.getByText('Updated Core Belief')).toBeInTheDocument();
      });
    });
  });
}); 