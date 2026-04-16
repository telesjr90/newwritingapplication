import { AnalysisRequest, AnalysisStatus, TextAnalysisResponse } from './types';

const API_BASE = '/api/v1/analysis';

export const analysisEndpoints = {
  analyzeText: async (request: AnalysisRequest): Promise<TextAnalysisResponse> => {
    const response = await fetch(`${API_BASE}/text`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error('Analysis request failed');
    }

    return response.json();
  },

  getAnalysisStatus: async (analysisId: string): Promise<AnalysisStatus> => {
    const response = await fetch(`${API_BASE}/status/${analysisId}`);

    if (!response.ok) {
      throw new Error('Failed to fetch analysis status');
    }

    return response.json();
  },
};
