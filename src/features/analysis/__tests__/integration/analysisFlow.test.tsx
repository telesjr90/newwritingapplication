import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import React from 'react';
import type { AnalysisResultsProps } from '../../components/AnalysisResults';
import { AnalysisResults } from '../../components/AnalysisResults';

const mockProps: AnalysisResultsProps = {
  isLoading: false,
  results: null,
  error: null,
};

const server = setupServer(
  http.post('/api/v1/analysis/text', () => {
    return HttpResponse.json({
      metrics: {
        wordCount: 100,
        readabilityScore: 75,
        clarity: 85,
        engagement: 80,
        coherence: 90,
      },
      suggestions: [],
    });
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('Analysis Flow Integration', () => {
  it('should display analysis results after text submission', async () => {
    render(<AnalysisResults {...mockProps} />);

    const textInput = screen.getByTestId('editor');
    await userEvent.type(textInput, 'Sample text for analysis');

    await waitFor(() => {
      expect(screen.getByTestId('text-analyzer-dashboard')).toBeVisible();
      expect(screen.getByTestId('word-count-display')).toHaveTextContent('100');
      expect(screen.getByTestId('readability-score')).toHaveTextContent('75');
    });
  });

  it('should handle analysis errors gracefully', async () => {
    server.use(
      http.post('/api/v1/analysis/text', () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    render(<AnalysisResults {...mockProps} />);

    const textInput = screen.getByTestId('editor');
    await userEvent.type(textInput, 'Sample text for analysis');

    await waitFor(() => {
      expect(screen.getByText(/analysis request failed/i)).toBeVisible();
    });
  });
});
