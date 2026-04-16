import { fireEvent, render, screen, waitFor } from '../../src/__tests__/utils/test-utils';
import { describe, it, expect, beforeEach, vi } from 'vitest';
;
import { AnalysisProvider } from '../../contexts/AnalysisContext';
import { Analysis } from '../../components/analysis/Analysis';
import { analysisService } from '../../services/analysisService';
import { errorService } from '../../services/errorService';

vi.mock('../../services/analysisService');
vi.mock('../../services/errorService');

describe('Analysis Integration Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should handle successful analysis flow', async () => {
        const mockAnalysisResult = {
            id: '123',
            status: 'completed',
            results: {
                patterns: [],
                metrics: {},
                insights: []
            }
        };

        analysisService.analyze.mockResolvedValueOnce(mockAnalysisResult);

        render(
            <AnalysisProvider>
                <Analysis />
            </AnalysisProvider>
        );

        // Trigger analysis
        fireEvent.click(screen.getByRole('button', { name: /start analysis/i }));

        // Wait for analysis completion
        await waitFor(() => {
            expect(screen.getByText(/analysis complete/i)).toBeInTheDocument();
        });

        // Verify service calls
        expect(analysisService.analyze).toHaveBeenCalled();
        expect(errorService.trackError).not.toHaveBeenCalled();
    });

    it('should handle analysis error flow', async () => {
        const mockError = new Error('Analysis failed');
        analysisService.analyze.mockRejectedValueOnce(mockError);

        render(
            <AnalysisProvider>
                <Analysis />
            </AnalysisProvider>
        );

        // Trigger analysis
        fireEvent.click(screen.getByRole('button', { name: /start analysis/i }));

        // Wait for error message
        await waitFor(() => {
            expect(screen.getByText(/analysis failed/i)).toBeInTheDocument();
        });

        // Verify error handling
        expect(errorService.trackError).toHaveBeenCalledWith(mockError);
    });
});
