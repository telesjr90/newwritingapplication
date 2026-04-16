import { setupServer } from 'msw/node';
import { API_BASE_URL } from '../../config';
import type { AnalysisProgress } from '../../__mocks__/utils/types';
import { http } from '../setup/msw';
import { createJsonHeaders, waitForResponse } from '../utils/testUtils';

const server = setupServer();

describe('Analysis Progress', () => {
  const mockProgress: AnalysisProgress = {
    status: 'IN_PROGRESS',
    percentComplete: 65,
    currentPhase: 'CHARACTER_ANALYSIS',
    message: 'Analyzing character relationships...',
  };

  it('should track analysis progress', async () => {
    server.use(
      http.get(`${API_BASE_URL}/analyze/progress`, () => {
        return new Response(JSON.stringify({ progress: mockProgress }), {
          headers: createJsonHeaders(),
        });
      })
    );

    const response = await fetch(`${API_BASE_URL}/analyze/progress`);
    const data = await waitForResponse(response);

    expect(data.progress).toEqual(mockProgress);
  });

  it('should handle not started state', async () => {
    const notStartedProgress: AnalysisProgress = {
      status: 'NOT_STARTED',
      percentComplete: 0,
      currentPhase: 'CHARACTER_ANALYSIS',
      message: 'Analysis not started',
    };

    server.use(
      http.get(`${API_BASE_URL}/analyze/progress`, () => {
        return new Response(JSON.stringify({ progress: notStartedProgress }), {
          headers: createJsonHeaders(),
        });
      })
    );

    const response = await fetch(`${API_BASE_URL}/analyze/progress`);
    const data = await waitForResponse(response);

    expect(data.progress.status).toBe('NOT_STARTED');
    expect(data.progress.percentComplete).toBe(0);
  });

  it('should handle completed state', async () => {
    const completedProgress: AnalysisProgress = {
      status: 'COMPLETED',
      percentComplete: 100,
      currentPhase: 'THEME_ANALYSIS',
      message: 'Analysis completed successfully',
    };

    server.use(
      http.get(`${API_BASE_URL}/analyze/progress`, () => {
        return new Response(JSON.stringify({ progress: completedProgress }), {
          headers: createJsonHeaders(),
        });
      })
    );

    const response = await fetch(`${API_BASE_URL}/analyze/progress`);
    const data = await waitForResponse(response);

    expect(data.progress.status).toBe('COMPLETED');
    expect(data.progress.percentComplete).toBe(100);
  });

  it('should handle error state', async () => {
    const errorProgress: AnalysisProgress = {
      status: 'ERROR',
      percentComplete: 45,
      currentPhase: 'RELATIONSHIP_ANALYSIS',
      message: 'Error analyzing relationships: insufficient data',
    };

    server.use(
      http.get(`${API_BASE_URL}/analyze/progress`, () => {
        return new Response(JSON.stringify({ progress: errorProgress }), {
          headers: createJsonHeaders(),
        });
      })
    );

    const response = await fetch(`${API_BASE_URL}/analyze/progress`);
    const data = await waitForResponse(response);

    expect(data.progress.status).toBe('ERROR');
    expect(data.progress.message).toContain('Error');
  });

  it('should validate progress percentage range', async () => {
    const progressUpdates: AnalysisProgress[] = [
      {
        status: 'IN_PROGRESS',
        percentComplete: 0,
        currentPhase: 'CHARACTER_ANALYSIS',
        message: 'Starting analysis...',
      },
      {
        status: 'IN_PROGRESS',
        percentComplete: 50,
        currentPhase: 'RELATIONSHIP_ANALYSIS',
        message: 'Analyzing relationships...',
      },
      {
        status: 'COMPLETED',
        percentComplete: 100,
        currentPhase: 'THEME_ANALYSIS',
        message: 'Analysis complete',
      },
    ];

    for (const progress of progressUpdates) {
      server.use(
        http.get(`${API_BASE_URL}/analyze/progress`, () => {
          return new Response(JSON.stringify({ progress }), {
            headers: createJsonHeaders(),
          });
        })
      );

      const response = await fetch(`${API_BASE_URL}/analyze/progress`);
      const data = await waitForResponse(response);

      expect(data.progress.percentComplete).toBeGreaterThanOrEqual(0);
      expect(data.progress.percentComplete).toBeLessThanOrEqual(100);
    }
  });
});
